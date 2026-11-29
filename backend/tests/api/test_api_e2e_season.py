"""Simulación de punta a punta por la API (Sprint 35, a pedido del dueño): lo que no alcanzó a probar en el
iPhone. Un DT arma su equipo, busca un partido 5 vs 5, invita un refuerzo, juegan, califican y las fichas
progresan. [SIMULACIÓN] con usuarios de prueba.
"""

from datetime import UTC, datetime, timedelta

from app.services.clock import FixedClock
from tests.api.conftest import auth, register


def _profile(client, user, **body):  # type: ignore[no-untyped-def]
    got = client.post("/api/v1/me/card-profile", headers=auth(user["token"]), json=body)
    assert got.status_code == 200, got.text


def _team(client, owner, name, barrio, as_coach=False):  # type: ignore[no-untyped-def]
    got = client.post("/api/v1/teams", headers=auth(owner["token"]), json={
        "name": name, "sport_code": "FOOTBALL", "modality_code": "F7", "city": "Ciudad Prueba",
        "neighborhood": barrio, "as_coach": as_coach})
    assert got.status_code == 201, got.text
    return got.json()["team"]["id"]


def _join(client, admin, player, team_id):  # type: ignore[no-untyped-def]
    req = client.post(f"/api/v1/teams/{team_id}/join-requests", headers=auth(player["token"]), json={}).json()
    assert client.post(f"/api/v1/join-requests/{req['id']}/approve", headers=auth(admin["token"])).status_code == 200


def test_a_whole_match_from_card_to_progress(client):
    dt = register(client, "dt@r.test", "COACH")
    nueve, diez = register(client, "nueve@r.test"), register(client, "diez@r.test")
    libre, rival = register(client, "libre@r.test"), register(client, "rival@r.test")
    _profile(client, dt, formation="2-2", style="COUNTER")
    _profile(client, nueve, position="DEL", foot="RIGHT", nickname="Toro", name_choice="NICKNAME")
    for user in (diez, libre, rival):
        _profile(client, user, position="MED", foot="LEFT")
    team_a = _team(client, dt, "Águilas", "Barrio Uno", as_coach=True)
    team_b = _team(client, rival, "Bravos", "Barrio Dos")
    for player in (nueve, diez):
        _join(client, dt, player, team_a)
    client.post("/api/v1/me/free-agent", headers=auth(libre["token"]),
                json={"sport_code": "FOOTBALL", "active": True, "position": "Mediocampista", "note": "Juego donde sea"})
    # 1. Búsqueda 5 vs 5, oferta del rival y contrato que guarda los 5 por lado.
    start = datetime.now(UTC) + timedelta(days=1)
    request = client.post(f"/api/v1/teams/{team_a}/match-requests", headers=auth(dt["token"]), json={
        "window_start": start.isoformat(), "window_end": (start + timedelta(days=2)).isoformat(), "scope": "CITY",
        "referee_mode": "EITHER", "place_kind": "INFORMAL", "players_per_side": 5}).json()
    assert request["players_per_side"] == 5
    offers = f"/api/v1/teams/{team_b}/match-requests/{request['id']}/offers"
    offer = client.post(offers, headers=auth(rival["token"]),
                        json={"proposed_start": (start + timedelta(hours=5)).isoformat(), "referee_mode": "WITHOUT",
                              "place_kind": "INFORMAL"}).json()
    contract_id = client.post(f"/api/v1/offers/{offer['id']}/accept", headers=auth(dt["token"])).json()["contract_id"]
    terms = client.get(f"/api/v1/contracts/{contract_id}", headers=auth(dt["token"])).json()["current"]["terms"]
    assert terms["players_per_side"] == 5
    # 2. Refuerzo: el agente libre acepta jugar ese partido.
    guest = client.post(f"/api/v1/contracts/{contract_id}/guests", headers=auth(dt["token"]),
                        json={"user_id": libre["user"]["id"]}).json()
    assert client.post(f"/api/v1/guests/{guest['id']}/decision", headers=auth(libre["token"]),
                       json={"accept": True}).json()["status"] == "ACTIVE"
    # 3. Convocatoria, firma, partido y resultado confirmado por el rival.
    ids = [nueve["user"]["id"], diez["user"]["id"], libre["user"]["id"]]
    assert client.post(f"/api/v1/contracts/{contract_id}/callup", headers=auth(dt["token"]),
                       json={"user_ids": ids}).status_code == 200
    for user in (dt, rival):
        client.post(f"/api/v1/contracts/{contract_id}/sign", headers=auth(user["token"]), json={"version": 1})
    client.app.state.clock = FixedClock(datetime.now(UTC) + timedelta(days=2))
    for user in (dt, rival):
        client.post(f"/api/v1/contracts/{contract_id}/result", headers=auth(user["token"]),
                    json={"host_score": 3, "guest_score": 0})
    lineup = client.post(f"/api/v1/contracts/{contract_id}/lineup", headers=auth(dt["token"]), json={"players": [
        {"user_id": nueve["user"]["id"], "goals": 2}, {"user_id": diez["user"]["id"], "goals": 1},
        {"user_id": libre["user"]["id"], "goals": 0}]})
    assert lineup.status_code == 200, lineup.text
    # 4. Cada jugador califica al compañero sorteado; uno califica al DT.
    raters = 0
    for user in (nueve, diez, libre):
        pending = client.get(f"/api/v1/contracts/{contract_id}/ratings/pending", headers=auth(user["token"])).json()
        assert len(pending) == 1 and pending[0]["user_id"] != user["user"]["id"]
        sent = client.post(f"/api/v1/contracts/{contract_id}/ratings", headers=auth(user["token"]),
                           json={"rated_id": pending[0]["user_id"], "stars": [5, 5, 4, 4, 3, 3]})
        assert sent.status_code == 201, sent.text
        coach = client.get(f"/api/v1/contracts/{contract_id}/coach-rating", headers=auth(user["token"])).json()
        if coach:
            raters += 1
            client.post(f"/api/v1/contracts/{contract_id}/coach-rating", headers=auth(user["token"]),
                        json={"stars": 5})
    assert raters == 1
    # 5. Las fichas progresan: apodo en la carta, atributos que suben y DT con su partido.
    card = client.get(f"/api/v1/players/{nueve['user']['id']}/card", headers=auth(dt["token"])).json()
    assert (card["card_name"], card["matches"], card["goals"]) == ("Toro", 1, 2)
    assert all(a["progress"] > 0 for a in card["card"]["attributes"][:4])  # victoria y buenas estrellas
    free_card = client.get(f"/api/v1/players/{libre['user']['id']}/card", headers=auth(dt["token"])).json()
    assert (free_card["matches"], free_card["teams"]) == (1, [])  # progresó sin unirse al equipo
    coach = client.get(f"/api/v1/coaches/{dt['user']['id']}/card", headers=auth(nueve["token"])).json()
    assert (coach["matches"], coach["wins"], coach["rating_votes"]) == (1, 1, 1)
    assert coach["attributes"][0]["progress"] == 24  # WIN: victoria +8 × 3 de calibración
    # 6. Sprint 36: el mejor del partido gana «Duelo» y la puede elegir para mostrarla.
    events = card["events"]
    assert [e["code"] for e in events] == ["DUELO"] and events[0]["label"] == "Águilas vs Bravos"
    shown = client.post("/api/v1/me/showcase", headers=auth(nueve["token"]),
                        json={"kind": "EVENT", "ref": str(events[0]["id"])})
    assert shown.status_code == 200, shown.text
    again = client.get(f"/api/v1/players/{nueve['user']['id']}/card", headers=auth(dt["token"])).json()
    assert again["showcase"]["event"]["code"] == "DUELO"
    squad = client.get(f"/api/v1/teams/{team_a}/squad", headers=auth(nueve["token"])).json()
    mine = next(m for m in squad["members"] if m["user_id"] == nueve["user"]["id"])
    assert mine["showcase"]["kind"] == "EVENT"
