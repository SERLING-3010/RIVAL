"""Familia 99 (Tarea 6): entrega por posición, auditoría y enganche en la ficha [SIMULACIÓN]."""

import json
from datetime import timedelta

from sqlalchemy import select

from app.domain import elite99
from app.domain.feat_rules import Progress
from app.domain.legend_rules import LegendContext
from app.persistence.models_audit import AuditEvent
from app.persistence.models_cards import SpecialCard
from app.persistence.models_identity import UserAccount
from app.services import card_queries, elite99_service, legend_history, special_card_service
from tests.services.test_legend_face import STATS, with_media
from tests.services.test_team_service import new_user

GIGANTE = elite99.CODES[0]


def all_done(monkeypatch):  # type: ignore[no-untyped-def]
    monkeypatch.setattr(elite99, "progress", lambda c: [(card, [Progress(1, 1, True) for _o in card.objectives])
                                                        for card in elite99.ALL])


def empty() -> LegendContext:
    return LegendContext([], set(), {}, None)


def codes_of(position: str) -> set[str]:
    return {c for c in elite99.CODES if elite99.POSITION[c] == position}


def owned(ctx, user_id) -> set[str]:
    return set(ctx.db.scalars(select(SpecialCard.code).where(SpecialCard.user_id == user_id)))


def test_awards_only_own_position(ctx, clock, monkeypatch):
    user = new_user(ctx, "d@r.test")
    all_done(monkeypatch)
    page = elite99_service.refresh(ctx, user.id, "Delantero", clock.now() - timedelta(days=1), empty())
    gigante = next(c for c in page.cards if c.code == GIGANTE)
    assert elite99.POSITION[GIGANTE] == "GK" and not gigante.eligible and gigante.earned_at is None
    assert all(g.done for g in gigante.goals) and len(gigante.goals) == 10  # el avance se ve igual
    assert owned(ctx, user.id) == codes_of("FWD")
    assert {c.code for c in page.cards if c.eligible} == codes_of("FWD")
    nobody = new_user(ctx, "e@r.test")
    page = elite99_service.refresh(ctx, nobody.id, None, clock.now() - timedelta(days=1), empty())
    assert not any(c.eligible for c in page.cards) and owned(ctx, nobody.id) == set()


def test_without_unlock_everything_is_zero(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    all_done(monkeypatch)
    page = elite99_service.refresh(ctx, user.id, "Arquero", None)
    assert page.unlocked_at is None and len(page.cards) == len(elite99.CODES)
    assert all(g.current == 0 and not g.done for c in page.cards for g in c.goals)
    assert owned(ctx, user.id) == set()


def test_award_writes_audit_with_family(ctx, clock, monkeypatch):
    user = new_user(ctx, "d@r.test")
    all_done(monkeypatch)
    page = elite99_service.refresh(ctx, user.id, "Arquero", clock.now(), empty())
    assert {c.code for c in page.cards if c.earned_at is not None} == codes_of("GK")
    rows = ctx.db.scalars(select(AuditEvent.after_json).where(
        AuditEvent.action == special_card_service.AWARDED, AuditEvent.entity_id == f"{user.id}:{GIGANTE}"))
    assert [json.loads(r) for r in rows] == [{"code": GIGANTE, "family": "C99"}]
    elite99_service.refresh(ctx, user.id, "Arquero", clock.now(), empty())  # otra lectura: no repite
    assert ctx.db.scalar(select(AuditEvent.id).where(AuditEvent.action == special_card_service.AWARDED)
                         .where(AuditEvent.entity_id == f"{user.id}:{GIGANTE}").offset(1)) is None


def test_card_face_keeps_counting_after_media_drops(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    ctx.db.get(UserAccount, user.id).position = "Arquero"
    ctx.db.flush()
    with_media(monkeypatch, 90)
    card_queries.face(ctx, user.id, STATS)  # abre la familia; sin partidos no gana nada
    assert owned(ctx, user.id) & set(elite99.CODES) == set()
    print("POS", repr(ctx.db.get(UserAccount, user.id).position), elite99_service.winnable(ctx, user.id, ctx.db.get(UserAccount, user.id).position))
    with_media(monkeypatch, 80)
    seen: list[int] = []
    real = legend_history.context

    def context(ctx, user_id):  # type: ignore[no-untyped-def]
        seen.append(user_id)
        return real(ctx, user_id)

    monkeypatch.setattr(legend_history, "context", context)
    all_done(monkeypatch)
    card_queries.face(ctx, user.id, STATS)
    assert seen == [user.id]  # bajo 85 igual arma la base, una sola vez
    assert owned(ctx, user.id) & set(elite99.CODES) == codes_of("GK")



def test_card_face_skips_99_when_nothing_left_to_win(ctx, clock, monkeypatch):
    user = new_user(ctx, "d@r.test")
    keeper = new_user(ctx, "k@r.test")
    ctx.db.get(UserAccount, user.id).position = None  # sin posición no puede ganar ninguna
    ctx.db.get(UserAccount, keeper.id).position = "Arquero"
    ctx.db.flush()
    with_media(monkeypatch, 90)
    card_queries.face(ctx, user.id, STATS)  # abre la familia de los dos
    card_queries.face(ctx, keeper.id, STATS)
    all_done(monkeypatch)
    elite99_service.refresh(ctx, keeper.id, "Arquero", clock.now(), empty())  # ya tiene las 3 de arquero
    seen: list[int] = []
    monkeypatch.setattr(legend_history, "context", lambda ctx, user_id: seen.append(user_id))
    with_media(monkeypatch, 80)
    card_queries.face(ctx, user.id, STATS)
    card_queries.face(ctx, keeper.id, STATS)
    assert seen == []  # bajo 85 y sin nada que ganar: no se arma el historial
    assert elite99_service.winnable(ctx, keeper.id, "Delantero")
    assert not elite99_service.winnable(ctx, keeper.id, "Arquero") and not elite99_service.winnable(ctx, user.id, None)
