"""API del partido en vivo (Sprint 39)."""

from datetime import datetime, timedelta

from app.services.clock import FixedClock
from tests.api.conftest import auth
from tests.api.test_api_contracts import matched


def signed_at_kickoff(client):
    a, b, c, team_a, contract_id = matched(client)
    for user in (a, b):
        client.post(f"/api/v1/contracts/{contract_id}/sign", headers=auth(user["token"]), json={"version": 1})
    contract = client.get(f"/api/v1/contracts/{contract_id}", headers=auth(a["token"])).json()
    kickoff = datetime.fromisoformat(contract["current"]["terms"]["kickoff_at"])
    client.app.state.clock = FixedClock(kickoff)
    return a, b, c, team_a, contract_id, kickoff


def test_api_live_flow(client):
    a, _b, _c, team_a, contract_id, kickoff = signed_at_kickoff(client)
    url = f"/api/v1/contracts/{contract_id}/live"
    assert client.get(url, headers=auth(a["token"])).json() is None
    started = client.post(f"{url}/start", headers=auth(a["token"]), json={"mode": "HALVES_25"})
    assert started.status_code == 200, started.text
    assert (started.json()["phase"], started.json()["can_control"]) == ("FIRST_HALF", True)
    client.app.state.clock = FixedClock(kickoff + timedelta(minutes=10))
    goal = client.post(f"{url}/goals", headers=auth(a["token"]), json={"team_id": team_a})
    assert goal.status_code == 200, goal.text
    ended = client.post(f"{url}/end", headers=auth(a["token"]))
    assert ended.status_code == 200, ended.text
    final = client.get(url, headers=auth(a["token"])).json()
    assert (final["phase"], final["host_score"], [g["minute"] for g in final["goals"]]) == ("ENDED", 1, [11])


def test_api_errors(client):
    a, b, c, _team_a, contract_id, _kickoff = signed_at_kickoff(client)
    url = f"/api/v1/contracts/{contract_id}/live"
    assert client.get(url, headers=auth(c["token"])).status_code == 404
    assert client.post(f"{url}/start", headers=auth(a["token"]), json={}).status_code == 200
    late = client.post(f"{url}/end", headers=auth(b["token"]))
    assert (late.status_code, late.json()["code"]) == (403, "LIVE_NOT_CONTROLLER")


def test_api_next_match(client):
    a, _b, c, team_a, contract_id, _kickoff = signed_at_kickoff(client)
    mine = client.get("/api/v1/me/next-match", headers=auth(a["token"])).json()
    assert (mine["contract_id"], mine["my_team_id"], mine["live_phase"]) == (contract_id, team_a, None)
    assert client.get("/api/v1/me/next-match", headers=auth(c["token"])).json() is None
