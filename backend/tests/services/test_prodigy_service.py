"""Entrega de cartas Prodigio, karma y vitrina."""

from dataclasses import replace

import pytest

from app.api.schemas_cards import showcase_out
from app.domain import card_rules, prodigies, special_cards
from app.domain.errors import DomainError
from app.domain.feat_rules import Progress
from app.domain.prodigy_rules import ProdigyContext
from app.services import (attribute_service, card_queries, legend_history, prodigy_history, prodigy_karma_service, prodigy_service,
                          showcase_service, special_card_service)
from app.services.manager_views import PlayerStats
from tests.services.test_team_service import new_user

STATS = PlayerStats(0, 0, 0, 0, 0)


def all_done(monkeypatch):  # type: ignore[no-untyped-def]
    ctx_stub = ProdigyContext([], set(), {}, None)
    monkeypatch.setattr(prodigy_history, "context", lambda ctx, user_id, base=None: ctx_stub)
    monkeypatch.setattr(prodigies, "progress", lambda c: [(p, [Progress(1, 1, True) for _o in p.objectives])
                                                          for p in prodigies.ALL])


def codes(ctx, user):  # type: ignore[no-untyped-def]
    return {c for c in special_card_service.owned(ctx, [user.id])[user.id] if c.startswith("PRODIGIO_")}


def with_media(monkeypatch, media):  # type: ignore[no-untyped-def]
    real = attribute_service.sheet
    monkeypatch.setattr(attribute_service, "sheet", lambda *a, **k: replace(real(*a, **k), media=media))


def test_awarded_at_min_media(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    prodigy_service.refresh(ctx, user.id, 96)
    assert "PRODIGIO_NEON" not in codes(ctx, user) and "PRODIGIO_BRASA" in codes(ctx, user)
    page = prodigy_service.refresh(ctx, user.id, 97)
    assert codes(ctx, user) == set(prodigies.CODES)
    assert all(c.earned_at is not None and len(c.goals) == 15 for c in page.cards)


def test_kept_after_media_drop(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    prodigy_service.refresh(ctx, user.id, 97)
    page = prodigy_service.refresh(ctx, user.id, 80)
    assert codes(ctx, user) == set(prodigies.CODES) and all(c.earned_at is not None for c in page.cards)


def test_color_follows_karma(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    assert prodigy_service.refresh(ctx, user.id, 97).karma.side == "HEROE"
    real = prodigy_karma_service.for_user
    monkeypatch.setattr(prodigy_karma_service, "for_user",
                        lambda *a: replace(real(*a), hero=0, villain=9, side="VILLANO"))
    page = prodigy_service.refresh(ctx, user.id, 97)
    assert page.karma.side == "VILLANO" and all(c.earned_at is not None for c in page.cards)


def test_face_skips_below_95(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    seen: list[int] = []
    monkeypatch.setattr(prodigy_service, "refresh",
                        lambda c, u, m, b=None, **k: seen.append(u) or prodigy_service.ProdigyPage(None, []))
    with_media(monkeypatch, 94)
    card_queries.face(ctx, user.id, STATS)
    assert seen == []
    with_media(monkeypatch, 95)
    card_queries.face(ctx, user.id, STATS)
    assert seen == [user.id]


def test_face_awards_prodigies_and_adds_40_each(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    other = new_user(ctx, "e@r.test")
    with_media(monkeypatch, 99)
    base = card_queries.face(ctx, other.id, STATS)
    all_done(monkeypatch)
    face = card_queries.face(ctx, user.id, STATS)
    assert codes(ctx, user) == set(prodigies.CODES)
    assert face.market_value - base.market_value == 40 * len(prodigies.CODES)
    assert not (face.display_tier or "").startswith("PRODIGIO_")


def test_showcase_prodigy(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    with pytest.raises(DomainError):
        showcase_service.choose(ctx, user, "PRODIGY", "PRODIGIO_NEON")
    prodigy_service.refresh(ctx, user.id, 97)
    shown = showcase_service.choose(ctx, user, "PRODIGY", "PRODIGIO_NEON")
    assert shown is not None and (shown.kind, shown.ref) == ("PRODIGY", "PRODIGIO_NEON")
    with pytest.raises(DomainError):
        showcase_service.choose(ctx, user, "PRODIGY", "PRODIGIO_NADA")


def test_showcase_carries_karma_only_for_prodigy(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    prodigy_service.refresh(ctx, user.id, 97)
    real = prodigy_karma_service.for_user
    monkeypatch.setattr(prodigy_karma_service, "for_user",
                        lambda *a: replace(real(*a), hero=1, villain=6, side="VILLANO"))
    shown = showcase_out(showcase_service.choose(ctx, user, "PRODIGY", "PRODIGIO_NEON"))
    assert shown is not None and shown.karma == "VILLANO"
    basic = card_rules.tier(attribute_service.sheet(ctx, user.id, user.position).media).name
    tier = showcase_out(showcase_service.choose(ctx, user, "TIER", basic))
    assert tier is not None and tier.karma is None


def test_best_ignores_prodigy_codes():
    assert special_cards.best({"PRODIGIO_NEON"}) is None
    assert special_cards.best({"PRODIGIO_NEON", special_cards.CODES[0]}) == special_cards.CODES[0]


def test_face_builds_legend_history_once(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    with_media(monkeypatch, 99)
    real, seen = legend_history.context, []
    monkeypatch.setattr(legend_history, "context", lambda c, u: seen.append(u) or real(c, u))
    card_queries.face(ctx, user.id, STATS)
    assert seen == [user.id]
