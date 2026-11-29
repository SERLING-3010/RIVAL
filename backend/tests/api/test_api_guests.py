"""API de la ficha al empezar y de los refuerzos (Sprint 32)."""

from tests.api.conftest import auth, register
from tests.api.test_api_contracts import matched


def test_new_player_must_create_card_profile(client):
    u = register(client, "nuevo@r.test")
    me = client.get("/api/v1/me", headers=auth(u["token"])).json()
    assert me["needs_card_profile"] is True
    bad = client.post("/api/v1/me/card-profile", headers=auth(u["token"]), json={"position": "DEL"})
    assert (bad.status_code, bad.json()["code"]) == (422, "CARD_PROFILE_INCOMPLETE")
    ok = client.post("/api/v1/me/card-profile", headers=auth(u["token"]),
                     json={"position": "DEL", "foot": "RIGHT", "nickname": "Toro", "name_choice": "NICKNAME"})
    assert ok.status_code == 200, ok.text
    body = ok.json()
    assert (body["position"], body["preferred_foot"], body["card_nickname"], body["needs_card_profile"]) == \
        ("Delantero", "RIGHT", "Toro", False)
    card = client.get(f"/api/v1/players/{u['user']['id']}/card", headers=auth(u["token"])).json()
    assert (card["card_name"], card["display_name"]) == ("Toro", "José Peña")  # Sprint 35: el apodo en la carta


def test_guest_invite_through_api(client):
    a, _b, _c, _team_a, contract_id = matched(client)
    free = register(client, "libre@r.test")
    sent = client.post(f"/api/v1/contracts/{contract_id}/guests", headers=auth(a["token"]),
                       json={"user_id": free["user"]["id"]})
    assert sent.status_code == 201, sent.text
    mine = client.get("/api/v1/me/guest-invites", headers=auth(free["token"])).json()
    assert [(g["id"], g["status"]) for g in mine] == [(sent.json()["id"], "INVITED")]
    pending = client.get("/api/v1/me/pending", headers=auth(free["token"])).json()
    assert [(p["kind"], p["target"]) for p in pending] == [("GUEST_INVITE", "guests")]
    done = client.post(f"/api/v1/guests/{sent.json()['id']}/decision", headers=auth(free["token"]),
                       json={"accept": True})
    assert done.json()["status"] == "ACTIVE"
    listed = client.get(f"/api/v1/contracts/{contract_id}/guests", headers=auth(a["token"])).json()
    assert [g["player_name"] for g in listed] == ["José Peña"]
