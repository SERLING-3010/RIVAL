"""Cartas 99 del jugador (Tarea 6): avance, entrega por posición y vista.

Una carta se entrega cuando la familia está abierta (media 90 alguna vez), la posición del jugador es la de la
carta y sus 10 objetivos están hechos desde la apertura. Las de otra posición muestran su avance pero nunca se
entregan. Desde la entrega es suya aunque la media baje: `award` solo agrega filas y deja la auditoría.
"""

from dataclasses import dataclass
from datetime import datetime

from app.domain import attribute_rules, elite99
from app.domain.elite99_rules import Elite99Context
from app.domain.feat_rules import Progress
from app.domain.legend_rules import LegendContext
from app.services import elite99_history, special_card_service
from app.services.context import ServiceContext

FAMILY = "C99"


@dataclass(frozen=True)
class Card99GoalView:
    title: str
    current: int
    target: int
    done: bool


@dataclass(frozen=True)
class Card99View:
    code: str
    title: str
    position: str  # GK, DEF, MID o FWD
    eligible: bool  # la posición del jugador es la de la carta
    earned_at: datetime | None
    goals: list[Card99GoalView]


@dataclass(frozen=True)
class Cards99Page:
    unlocked_at: datetime | None
    cards: list[Card99View]


def refresh(ctx: ServiceContext, user_id: int, position: str | None, unlocked_at: datetime | None,
            base: LegendContext | None = None) -> Cards99Page:
    """`position` es la etiqueta de la ficha («Arquero»…); sin posición no es elegible para ninguna."""
    kind = attribute_rules.kind(position) if position is not None else None
    if unlocked_at is None:  # sin apertura: metas sobre un contexto vacío, todo en 0 y sin tocar el historial
        empty = Elite99Context(records=[], month_awards=set(), team_matches={}, position=position)
        progress = [(card, [Progress(0, g.target, False) for g in goals]) for card, goals in elite99.progress(empty)]
    else:
        progress = elite99.progress(elite99_history.context(ctx, user_id, unlocked_at, base))
    eligible = {card.code: elite99.POSITION[card.code] == kind for card, _g in progress}
    reached = [card.code for card, goals in progress if eligible[card.code] and all(g.reached for g in goals)]
    have = special_card_service.award(ctx, user_id, reached, note=lambda: {"family": FAMILY})
    cards = [Card99View(card.code, card.title, elite99.POSITION[card.code], eligible[card.code], have.get(card.code),
                        [Card99GoalView(o.title, g.current, g.target, g.reached)
                         for o, g in zip(card.objectives, goals, strict=True)])
             for card, goals in progress]
    return Cards99Page(unlocked_at, cards)


def winnable(ctx: ServiceContext, user_id: int, position: str | None) -> bool:
    """¿Le queda alguna carta de su posición por ganar? Si no, la ficha no necesita calcular la familia."""
    kind = attribute_rules.kind(position) if position is not None else None
    have = special_card_service.owned(ctx, [user_id])[user_id]
    return kind is not None and any(elite99.POSITION[c] == kind and c not in have for c in elite99.CODES)
