"""API de asistencias y atajadas: la planilla las marca y el rival las confirma."""

from tests.api.conftest import auth
from tests.api.test_api_results import signed_and_played


def test_stat_claim_marked_in_lineup_and_confirmed_by_rival(client):
    a, b, c, _team_a, contract_id = signed_and_played(client)
    for user in (a, b):
        client.post(f"/api/v1/contracts/{contract_id}/result", headers=auth(user["token"]),
                    json={"host_score": 2, "guest_score": 0})
    lineup = client.post(f"/api/v1/contracts/{contract_id}/lineup", headers=auth(a["token"]),
                         json={"players": [{"user_id": a["user"]["id"], "goals": 2, "saves": 5, "goalkeeper": True}]})
    assert lineup.status_code == 200, lineup.text
    outsider = client.get(f"/api/v1/contracts/{contract_id}/stat-claims", headers=auth(c["token"]))
    assert outsider.status_code == 404
    claims = client.get(f"/api/v1/contracts/{contract_id}/stat-claims", headers=auth(b["token"])).json()
    assert [(x["stat"], x["amount"], x["status"], x["can_decide"]) for x in claims] == [("SAVE", 5, "PENDING", True)]
    done = client.post(f"/api/v1/stat-claims/{claims[0]['id']}/decision", headers=auth(b["token"]),
                       json={"accept": True})
    assert done.json() == {"status": "CONFIRMED"}
