"""Cartas de hazaña del jugador (Sprint 31): avance, otorgamiento y ventaja sobre los atributos.

Se recalculan con la ficha (y por eso con cada resultado, planilla, gol confirmado o calificación, como
las especiales del Sprint 26). Una vez ganada, la carta es para siempre aunque la racha se corte o cambie
de posición. La ventaja total se suma a los seis atributos, con tope de +10.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.domain import feat_cards
from app.persistence.models_cards import FeatCard
from app.services import feat_competitions, feat_history
from app.services.audit_service import record_event
from app.services.context import ServiceContext


@dataclass(frozen=True)
class FeatView:
    code: str
    bonus: int
    goal: str
    current: int
    target: int
    earned_at: datetime | None


def owned(ctx: ServiceContext, user_id: int) -> dict[str, datetime]:
    return {c.code: c.earned_at for c in ctx.db.scalars(select(FeatCard).where(FeatCard.user_id == user_id))}


def bonus_of(ctx: ServiceContext, user_id: int) -> int:
    return feat_cards.bonus(set(owned(ctx, user_id)))


def _award(ctx: ServiceContext, user_id: int, code: str) -> datetime:
    now = ctx.clock.now()
    try:
        with ctx.db.begin_nested():  # otra lectura simultánea pudo otorgarla primero
            ctx.db.add(FeatCard(user_id=user_id, code=code, earned_at=now))
            ctx.db.flush()
            record_event(ctx, action="FEAT_CARD_EARNED", entity="user_account", entity_id=user_id,
                         initiated_by=None, actor_type="SYSTEM_RULE", after={"code": code})
    except IntegrityError:
        pass
    return now


def refresh(ctx: ServiceContext, user_id: int, position_kind: str) -> list[FeatView]:
    """Las cartas de su posición (y las que ya ganó), con su avance; otorga las recién cumplidas."""
    have = owned(ctx, user_id)
    history = feat_history.played(ctx, user_id, position_kind)
    comps = feat_competitions.competitions(ctx, history)
    records = [p.record for p in history]
    views = []
    for card in feat_cards.CARDS:
        if position_kind not in card.kinds and card.code not in have:
            continue
        progress = card.rule(records, comps)
        if progress.reached and card.code not in have:
            have[card.code] = _award(ctx, user_id, card.code)
        current = progress.target if card.code in have else progress.current
        views.append(FeatView(card.code, card.bonus, card.goal, current, progress.target, have.get(card.code)))
    return views
