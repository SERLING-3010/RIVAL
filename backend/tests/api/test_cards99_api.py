"""API de las cartas 99: 20 cartas, apertura a media 90, jugador inexistente."""

from dataclasses import replace
from datetime import timedelta

from app.domain.elite99_rules import ELITE99_MIN_MEDIA
from app.domain import elite99
from app.services import attribute_service, feat_card_service, special_card_service
from app.persistence.models_identity import UserAccount
from app.services.context import ServiceContext
from app.services.clock import SystemClock
from tests.api.conftest import auth, register
from tests.conftest import CATALOG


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


def test_api_cards99_media_includes_pending_feat_bonus(client, monkeypatch):
    """Como la ficha: las hazañas se otorgan antes de la media; con su bono llega a 90."""
    real_sheet, real_refresh, granted = attribute_service.sheet, feat_card_service.refresh, []

    def refresh(*a, **k):  # type: ignore[no-untyped-def]
        granted.append(True)
        return real_refresh(*a, **k)

    monkeypatch.setattr(feat_card_service, "refresh", refresh)
    monkeypatch.setattr(attribute_service, "sheet", lambda *a, **k: replace(
        real_sheet(*a, **k), media=ELITE99_MIN_MEDIA if granted else ELITE99_MIN_MEDIA - 1))
    a = register(client, "a@r.test")
    body = client.get(f"/api/v1/users/{a['user']['id']}/cartas99", headers=auth(a["token"])).json()
    assert body["unlocked_at"] is not None


def test_api_cards99_shows_earned_card(client):
    a = register(client, "a@r.test")
    mid = next(c for c in elite99.CODES if elite99.POSITION[c] == "MID")
    with client.app.state.session_factory() as session:
        ctx = ServiceContext(db=session, clock=SystemClock(), catalog=CATALOG,
                             session_ttl=timedelta(days=1), session_idle=timedelta(days=1))
        session.get(UserAccount, a["user"]["id"]).position = "Mediocampista"
        special_card_service.award(ctx, a["user"]["id"], [mid])
        session.commit()
    cards = client.get(f"/api/v1/users/{a['user']['id']}/cartas99", headers=auth(a["token"])).json()["cards"]
    earned = [c for c in cards if c["earned_at"] is not None]
    assert [c["code"] for c in earned] == [mid] and earned[0]["eligible"] and earned[0]["position"] == "MID"
    assert sum(c["eligible"] for c in cards) == 5  # solo las cinco de su posición
