"""API de la carta del DT (Sprint 33)."""

from tests.api.conftest import auth, register


def test_new_coach_card_starts_at_fifty_with_his_formation(client):
    dt = register(client, "pizarra@r.test", role="COACH")
    client.post("/api/v1/me/card-profile", headers=auth(dt["token"]), json={"formation": "2-3-1", "style": "COUNTER"})
    got = client.get(f"/api/v1/coaches/{dt['user']['id']}/card", headers=auth(dt["token"]))
    assert got.status_code == 200, got.text
    body = got.json()
    assert (body["formation"], body["style"], body["media"], body["tier"], body["matches"]) == \
        ("2-3-1", "COUNTER", 50, "BRONCE", 0)
    assert [a["code"] for a in body["attributes"]] == ["WIN", "ATK", "DEF", "DEV", "LEA", "ORG"]
    player = register(client, "jugador@r.test")
    missing = client.get(f"/api/v1/coaches/{player['user']['id']}/card", headers=auth(dt["token"]))
    assert (missing.status_code, missing.json()["code"]) == (404, "COACH_NOT_FOUND")
