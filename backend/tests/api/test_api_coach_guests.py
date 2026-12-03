"""API del DT invitado (Sprint 37)."""

from tests.api.conftest import auth, register
from tests.api.test_api_contracts import matched


def test_coach_guest_through_api(client):
    a, _b, _c, _team_a, contract_id = matched(client)
    coach = register(client, "dtlibre@r.test", role="COACH")
    free = client.get("/api/v1/free-coaches", headers=auth(a["token"]),
                      params={"sport": "FOOTBALL", "city": "Barranquilla"}).json()
    assert [(c["user_id"], c["tier"]) for c in free] == [(coach["user"]["id"], "BRONCE")]
    sent = client.post(f"/api/v1/contracts/{contract_id}/coach-guests", headers=auth(a["token"]),
                       json={"user_id": coach["user"]["id"]})
    assert sent.status_code == 201, sent.text
    pending = client.get("/api/v1/me/pending", headers=auth(coach["token"])).json()
    assert [(p["kind"], p["target"]) for p in pending] == [("COACH_GUEST_INVITE", "guests")]
    mine = client.get("/api/v1/me/coach-guest-invites", headers=auth(coach["token"])).json()
    assert [g["status"] for g in mine] == ["INVITED"]
    done = client.post(f"/api/v1/coach-guests/{sent.json()['id']}/decision", headers=auth(coach["token"]),
                       json={"accept": True})
    assert done.json()["status"] == "ACTIVE"
    listed = client.get(f"/api/v1/contracts/{contract_id}/coach-guests", headers=auth(a["token"])).json()
    assert [(g["coach_name"], g["status"]) for g in listed] == [("José Peña", "ACTIVE")]
