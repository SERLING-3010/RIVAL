"""Cartas Prodigio del jugador: avance, karma, entrega y vista.

Una carta se entrega cuando sus 15 desafíos están hechos y la media de la carta alcanza su mínimo. Desde ahí
es suya aunque la media baje o el karma cambie: `award` solo agrega filas. El color es el karma actual.
"""

import json
from dataclasses import dataclass
from datetime import datetime
from functools import cache

from sqlalchemy import select

from app.domain import prodigies
from app.domain.legend_rules import LegendContext
from app.domain.prodigy_karma import Karma
from app.persistence.models_audit import AuditEvent
from app.persistence.models_cards import SpecialCard
from app.services import prodigy_history, prodigy_karma_service, special_card_service
from app.services.context import ServiceContext

PRODIGY_MIN_MEDIA = min(prodigies.MIN_MEDIA.values())
TITLES = {card.code: card.title for card in prodigies.ALL}


@dataclass(frozen=True)
class ProdigyGoalView:
    title: str
    live: bool
    current: int
    target: int
    done: bool


@dataclass(frozen=True)
class ProdigyView:
    code: str
    title: str
    min_media: int
    earned_at: datetime | None
    goals: list[ProdigyGoalView]
    earned_side: str | None = None  # karma con que se ganó (HEROE o VILLANO), del aviso de carta nueva


@dataclass(frozen=True)
class ProdigyPage:
    karma: Karma | None  # None solo si se pidió sin karma y no tiene ninguna carta
    cards: list[ProdigyView]


@dataclass(frozen=True)
class EarnedProdigyView:
    """Lo que la ficha necesita para revelar una carta recién ganada."""
    code: str
    title: str
    earned_at: datetime
    earned_side: str | None


def earned_sides(ctx: ServiceContext, user_id: int) -> dict[str, str]:
    """Lado del karma con que ganó cada carta, guardado en la auditoría al entregarla (regla AC)."""
    keys = [f"{user_id}:{code}" for code in prodigies.CODES]
    rows = ctx.db.scalars(select(AuditEvent.after_json).where(
        AuditEvent.action == special_card_service.AWARDED, AuditEvent.entity == "special_card",
        AuditEvent.entity_id.in_(keys)))
    notes = [json.loads(row) for row in rows if row]
    return {n["code"]: n["side"] for n in notes if "side" in n}


def earned(ctx: ServiceContext, user_id: int) -> list[EarnedProdigyView]:
    have = {code: at for code, at in ctx.db.execute(select(SpecialCard.code, SpecialCard.earned_at).where(
        SpecialCard.user_id == user_id, SpecialCard.code.in_(prodigies.CODES)))}
    sides = earned_sides(ctx, user_id) if have else {}
    return [EarnedProdigyView(code, TITLES[code], have[code], sides.get(code)) for code in prodigies.CODES
            if code in have]


def refresh(ctx: ServiceContext, user_id: int, card_media: int, base: LegendContext | None = None,
            with_karma: bool = True) -> ProdigyPage:
    """with_karma=False (la ficha): el karma solo se calcula si gana una carta ahora (para el aviso) o ya tiene
    alguna (para su color)."""
    history = prodigy_history.context(ctx, user_id, base)
    progress = prodigies.progress(history)
    reached = [card.code for card, goals in progress
               if card_media >= prodigies.MIN_MEDIA[card.code] and all(g.reached for g in goals)]
    karma = cache(lambda: prodigy_karma_service.for_user(ctx, user_id, history.records))
    have = special_card_service.award(ctx, user_id, reached, note=lambda: {"side": karma().side})
    sides = earned_sides(ctx, user_id) if any(code in have for code in prodigies.CODES) else {}
    cards = [ProdigyView(card.code, card.title, prodigies.MIN_MEDIA[card.code], have.get(card.code),
                         [ProdigyGoalView(o.title, o.live, g.current, g.target, g.reached)
                          for o, g in zip(card.objectives, goals, strict=True)], sides.get(card.code))
             for card, goals in progress]
    owns_any = any(c.earned_at is not None for c in cards)
    return ProdigyPage(karma() if with_karma or owns_any else None, cards)
