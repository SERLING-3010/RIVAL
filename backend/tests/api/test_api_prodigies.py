"""API de las cartas Prodigio."""

from dataclasses import replace

from app.domain import legends
from app.domain.feat_rules import Progress
from app.services import attribute_service
from tests.api.conftest import auth, register


def test_api_prodigies(client):
    a = register(client, "a@r.test")
    res = client.get(f"/api/v1/users/{a['user']['id']}/prodigios", headers=auth(a["token"]))
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["karma"]["side"] == "HEROE" and set(body["karma"]) == {"hero", "villain", "side"}
    assert len(body["cards"]) == 7 and all(len(c["goals"]) == 15 and c["earned_at"] is None for c in body["cards"])
    assert body["cards"][0]["code"] == "PRODIGIO_VOLTAJE" and body["cards"][0]["min_media"] == 95
    assert all(c["earned_side"] is None for c in body["cards"])  # sin ganar, sin karma de entrega
    assert client.get("/api/v1/users/99999/prodigios", headers=auth(a["token"])).status_code == 404
    assert client.get(f"/api/v1/users/{a['user']['id']}/prodigios").status_code == 401


def test_api_counts_legends_never_opened(client, monkeypatch):
    real = attribute_service.sheet
    monkeypatch.setattr(attribute_service, "sheet", lambda *a, **k: replace(real(*a, **k), media=90))
    monkeypatch.setattr(legends, "progress", lambda c: [(lg, [Progress(1, 1, True) for _o in lg.objectives])
                                                        for lg in legends.ALL])
    a = register(client, "a@r.test")
    body = client.get(f"/api/v1/users/{a['user']['id']}/prodigios", headers=auth(a["token"])).json()
    neon = next(c for c in body["cards"] if c["code"] == "PRODIGIO_NEON")
    goal = next(g for g in neon["goals"] if g["title"].startswith("Leyenda brillante"))
    assert goal["current"] >= 3 and goal["done"]
