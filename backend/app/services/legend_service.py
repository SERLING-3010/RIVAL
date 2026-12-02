"""Láminas de leyenda del jugador (Sprint 42): avance, entrega y vista.

Una lámina se entrega cuando sus 10 objetivos están hechos, la media de la carta es de 85 o más y la posición
es válida (Titán: arquero o defensa). Desde ahí es suya aunque la media baje: `award` solo agrega filas.
"""

from dataclasses import dataclass
from datetime import datetime

from app.domain import legends
from app.domain.legend_rules import LegendContext
from app.services import legend_history, special_card_service
from app.services.context import ServiceContext

LEGEND_MIN_MEDIA = 85


@dataclass(frozen=True)
class LegendGoalView:
    title: str
    live: bool
    current: int
    target: int
    done: bool


@dataclass(frozen=True)
class LegendView:
    code: str
    title: str
    earned_at: datetime | None
    goals: list[LegendGoalView]
    eligible: bool  # su posición puede ganarla


def refresh(ctx: ServiceContext, user_id: int, card_media: int, position: str | None,
            base: LegendContext | None = None) -> list[LegendView]:
    progress = legends.progress(base or legend_history.context(ctx, user_id))
    eligible = {legend.code: legends.allows(legend, position) for legend, _p in progress}
    reached = [legend.code for legend, goals in progress
               if eligible[legend.code] and card_media >= LEGEND_MIN_MEDIA and all(g.reached for g in goals)]
    have = special_card_service.award(ctx, user_id, reached)
    return [LegendView(legend.code, legend.title, have.get(legend.code),
                       [LegendGoalView(o.title, o.live, g.current, g.target, g.reached)
                        for o, g in zip(legend.objectives, goals, strict=True)], eligible[legend.code])
            for legend, goals in progress]
