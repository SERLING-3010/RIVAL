"""Cartas Prodigio del jugador: avance, karma, entrega y vista.

Una carta se entrega cuando sus 15 desafíos están hechos y la media de la carta alcanza su mínimo. Desde ahí
es suya aunque la media baje o el karma cambie: `award` solo agrega filas. El color es el karma actual.
"""

from dataclasses import dataclass
from datetime import datetime

from app.domain import prodigies
from app.domain.legend_rules import LegendContext
from app.domain.prodigy_karma import Karma
from app.services import prodigy_history, prodigy_karma_service, special_card_service
from app.services.context import ServiceContext

PRODIGY_MIN_MEDIA = min(prodigies.MIN_MEDIA.values())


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


@dataclass(frozen=True)
class ProdigyPage:
    karma: Karma
    cards: list[ProdigyView]


def refresh(ctx: ServiceContext, user_id: int, card_media: int, base: LegendContext | None = None) -> ProdigyPage:
    history = prodigy_history.context(ctx, user_id, base)
    progress = prodigies.progress(history)
    reached = [card.code for card, goals in progress
               if card_media >= prodigies.MIN_MEDIA[card.code] and all(g.reached for g in goals)]
    have = special_card_service.award(ctx, user_id, reached)
    cards = [ProdigyView(card.code, card.title, prodigies.MIN_MEDIA[card.code], have.get(card.code),
                         [ProdigyGoalView(o.title, o.live, g.current, g.target, g.reached)
                          for o, g in zip(card.objectives, goals, strict=True)])
             for card, goals in progress]
    return ProdigyPage(prodigy_karma_service.for_user(ctx, user_id, history.records), cards)
