"""API de las cartas Prodigio."""

from tests.api.conftest import auth, register


def test_api_prodigies(client):
    a = register(client, "a@r.test")
    res = client.get(f"/api/v1/users/{a['user']['id']}/prodigios", headers=auth(a["token"]))
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["karma"]["side"] == "HEROE" and set(body["karma"]) == {"hero", "villain", "side"}
    assert len(body["cards"]) == 7 and all(len(c["goals"]) == 15 and c["earned_at"] is None for c in body["cards"])
    assert body["cards"][0]["code"] == "PRODIGIO_VOLTAJE" and body["cards"][0]["min_media"] == 95
    assert client.get("/api/v1/users/99999/prodigios", headers=auth(a["token"])).status_code == 404
    assert client.get(f"/api/v1/users/{a['user']['id']}/prodigios").status_code == 401
