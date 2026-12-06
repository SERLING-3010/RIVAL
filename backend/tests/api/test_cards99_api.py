"""API de las cartas 99: 20 cartas, apertura a media 90, jugador inexistente."""

from dataclasses import replace

from app.domain.elite99_rules import ELITE99_MIN_MEDIA
from app.services import attribute_service
from tests.api.conftest import auth, register


def with_media(monkeypatch, media):  # type: ignore[no-untyped-def]
    real = attribute_service.sheet
    monkeypatch.setattr(attribute_service, "sheet", lambda *a, **k: replace(real(*a, **k), media=media))


def test_api_cards99_lists_twenty(client, monkeypatch):
    with_media(monkeypatch, ELITE99_MIN_MEDIA - 1)
    a = register(client, "a@r.test")
    res = client.get(f"/api/v1/users/{a['user']['id']}/cartas99", headers=auth(a["token"]))
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["unlocked_at"] is None and body["min_media"] == ELITE99_MIN_MEDIA
    assert len(body["cards"]) == 20 and all(c["earned_at"] is None for c in body["cards"])
    assert set(body["cards"][0]) == {"code", "title", "position", "eligible", "earned_at", "goals"}
    assert set(body["cards"][0]["goals"][0]) == {"title", "current", "target", "done"}
    assert client.get(f"/api/v1/users/{a['user']['id']}/cartas99").status_code == 401


def test_api_cards99_unlocks_at_min_media(client, monkeypatch):
    with_media(monkeypatch, ELITE99_MIN_MEDIA)
    a = register(client, "a@r.test")
    body = client.get(f"/api/v1/users/{a['user']['id']}/cartas99", headers=auth(a["token"])).json()
    assert body["unlocked_at"] is not None and len(body["cards"]) == 20


def test_api_cards99_unknown_player(client):
    a = register(client, "a@r.test")
    res = client.get("/api/v1/users/99999/cartas99", headers=auth(a["token"]))
    assert (res.status_code, res.json()["code"]) == (404, "PLAYER_NOT_FOUND")
