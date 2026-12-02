"""Revisión final de Prodigios: el aviso de carta nueva dice el karma con que se ganó (regla AC), la ficha no
calcula el karma de más y la entrega concurrente devuelve la fecha guardada."""

import json
from dataclasses import replace
from datetime import timedelta

import pytest
from pydantic import ValidationError
from sqlalchemy import select

from app.api.routes_prodigies import KarmaOut
from app.domain import prodigies
from app.persistence.models_audit import AuditEvent
from app.persistence.models_cards import SpecialCard
from app.services import card_queries, legend_history, prodigy_karma_service, prodigy_service, showcase_service
from app.services import special_card_service
from tests.services.test_prodigy_service import STATS, all_done, with_media
from tests.services.test_team_service import new_user


def side_is(monkeypatch, side: str) -> list[int]:  # type: ignore[no-untyped-def]
    """Fija el lado del karma y cuenta cuántas veces se calcula."""
    real, calls = prodigy_karma_service.for_user, []
    monkeypatch.setattr(prodigy_karma_service, "for_user",
                        lambda *a: calls.append(1) or replace(real(*a), side=side))
    return calls


def notices(ctx) -> dict[str, str]:  # type: ignore[no-untyped-def]
    rows = ctx.db.scalars(select(AuditEvent).where(AuditEvent.action == "SPECIAL_CARD_AWARDED"))
    return {json.loads(e.after_json)["code"]: json.loads(e.after_json)["side"] for e in rows}


def test_award_notice_keeps_the_side_it_was_won_with(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    side_is(monkeypatch, "VILLANO")
    page = prodigy_service.refresh(ctx, user.id, 97)
    assert notices(ctx) == {code: "VILLANO" for code in prodigies.CODES}
    assert all(c.earned_side == "VILLANO" for c in page.cards)
    side_is(monkeypatch, "HEROE")  # el karma cambia después: la carta se ganó como Villano
    page = prodigy_service.refresh(ctx, user.id, 97)
    assert page.karma is not None and page.karma.side == "HEROE"
    assert all(c.earned_side == "VILLANO" for c in page.cards) and len(notices(ctx)) == 7


def test_face_lists_earned_prodigies_with_current_karma(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    with_media(monkeypatch, 99)
    side_is(monkeypatch, "VILLANO")
    face = card_queries.face(ctx, user.id, STATS)
    assert [p.code for p in face.prodigies] == list(prodigies.CODES)
    assert all(p.earned_side == "VILLANO" and p.earned_at is not None and p.title for p in face.prodigies)
    assert face.prodigy_karma == "VILLANO"


def test_face_skips_karma_without_prodigies(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    with_media(monkeypatch, 99)
    calls = side_is(monkeypatch, "HEROE")
    face = card_queries.face(ctx, user.id, STATS)
    assert calls == [] and face.prodigies == [] and face.prodigy_karma is None


def test_showcase_reuses_the_karma_already_computed(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    prodigy_service.refresh(ctx, user.id, 97)
    showcase_service.choose(ctx, user, "PRODIGY", "PRODIGIO_NEON")
    seen: list[int] = []
    monkeypatch.setattr(legend_history, "context", lambda c, u: seen.append(u))
    shown = showcase_service.current(ctx, user, karma="VILLANO")
    assert shown is not None and shown.karma == "VILLANO" and seen == []


def test_concurrent_award_returns_the_stored_date(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    stored = ctx.clock.now() - timedelta(days=3)
    ctx.db.add(SpecialCard(user_id=user.id, code="PRODIGIO_NEON", earned_at=stored))  # otra lectura llegó antes
    ctx.db.flush()
    monkeypatch.setattr(special_card_service, "owned", lambda c, ids: {u: {} for u in ids})
    have = special_card_service.award(ctx, user.id, ["PRODIGIO_NEON"])
    assert have["PRODIGIO_NEON"] == stored


def test_karma_side_is_a_closed_set():
    assert KarmaOut(hero=1, villain=0, side="HEROE").side == "HEROE"
    with pytest.raises(ValidationError):
        KarmaOut.model_validate({"hero": 0, "villain": 0, "side": "NEUTRO"})
