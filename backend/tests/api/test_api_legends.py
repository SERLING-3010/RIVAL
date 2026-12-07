"""API de las láminas de leyenda (Sprint 42)."""

from tests.api.conftest import auth, register


def test_api_legends(client):
    a = register(client, "a@r.test")
    res = client.get(f"/api/v1/users/{a['user']['id']}/leyendas", headers=auth(a["token"]))
    assert res.status_code == 200, res.text
    body = res.json()
    assert len(body) == 8 and all(len(x["goals"]) == 10 and x["earned_at"] is None for x in body)
    assert body[0]["code"] == "LEYENDA_FUEGO" and body[0]["goals"][0]["title"]
    assert client.get("/api/v1/users/99999/leyendas", headers=auth(a["token"])).status_code == 404
    assert client.get(f"/api/v1/users/{a['user']['id']}/leyendas").status_code == 401
