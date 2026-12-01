"""Línea de tiempo en vivo de un partido para las láminas de leyenda (Sprint 42).

Solo vale si el registro en vivo terminó y su marcador (goles no anulados de cada equipo) coincide con el
resultado confirmado; si no, el partido no cuenta para nada «en vivo». El tipo de gol sale de los `GoalClaim`
CONFIRMED del jugador en ese partido, asignados en orden a sus goles en vivo; los demás goles van sin tipo.
"""

from dataclasses import dataclass

from sqlalchemy import select

from app.domain.legend_record import GoalEvent
from app.domain.live_rules import LiveMode, half_minutes
from app.persistence.models_cards import GoalClaim
from app.persistence.models_live import MatchLiveGoal
from app.services.context import ServiceContext
from app.services.feat_history import CONFIRMED_CLAIM
from app.services.live_goal_service import active_goals
from app.services.live_service import get_live


@dataclass(frozen=True)
class Timeline:
    half_minutes: int | None
    events: tuple[GoalEvent, ...] | None
    half_time: tuple[int, int] | None


NO_TIMELINE = Timeline(None, None, None)


def _claimed_kinds(ctx: ServiceContext, contract_id: int, user_id: int) -> list[str]:
    return list(ctx.db.scalars(select(GoalClaim.kind).where(
        GoalClaim.contract_id == contract_id, GoalClaim.user_id == user_id,
        GoalClaim.status == CONFIRMED_CLAIM).order_by(GoalClaim.id)))


def _ordered(goals: list[MatchLiveGoal]) -> list[MatchLiveGoal]:
    """Orden cronológico: periodo, minuto acumulado, descuento y, a igualdad, el orden de anotación."""
    return sorted(goals, key=lambda g: (g.period, g.minute, g.added, g.id))


def timeline(ctx: ServiceContext, contract_id: int, team_id: int, user_id: int,
             scored: int, conceded: int) -> Timeline:
    live = get_live(ctx, contract_id)
    if live is None or live.ended_at is None:
        return NO_TIMELINE
    goals = _ordered(active_goals(ctx, live.id))
    mine = sum(1 for g in goals if g.team_id == team_id)
    if (mine, len(goals) - mine) != (scored, conceded):
        return NO_TIMELINE
    kinds = iter(_claimed_kinds(ctx, contract_id, user_id))
    events = []
    for g in goals:
        own, by_me = g.team_id == team_id, g.scorer_id == user_id
        kind = next(kinds, None) if own and by_me else None
        events.append(GoalEvent(mine_team=own, by_me=by_me, period=g.period, minute=g.minute, added=g.added,
                                kind=kind, scorer=g.scorer_id))
    first = [e for e in events if e.period == 1]
    half = (sum(1 for e in first if e.mine_team), sum(1 for e in first if not e.mine_team))
    return Timeline(half_minutes(LiveMode(live.mode)), tuple(events), half)
