"""Línea de tiempo en vivo de un partido para las láminas de leyenda (Sprint 42).

Solo vale si el registro en vivo terminó (o venció su cierre automático), su marcador (goles no anulados de
cada equipo) coincide con el resultado confirmado y los goles en vivo del jugador son los de su planilla; si
no, el partido no cuenta para nada «en vivo» para él. Cada gol suyo lleva el tipo anotado en vivo solo si
tiene un `GoalClaim` CONFIRMED de ese mismo tipo en el partido (cada reclamo se usa una vez). El marcador al
descanso existe solo si el planillero inició el segundo tiempo. Leer la línea de tiempo nunca escribe.
"""

from collections import Counter
from dataclasses import dataclass

from sqlalchemy import select

from app.domain.legend_record import GoalEvent
from app.domain.live_rules import LiveMode, auto_end_due, half_minutes
from app.persistence.models_cards import GoalClaim
from app.persistence.models_live import MatchLive, MatchLiveGoal
from app.services.context import ServiceContext
from app.services.feat_history import CONFIRMED_CLAIM
from app.services.live_goal_service import active_goals


@dataclass(frozen=True)
class Timeline:
    half_minutes: int | None
    events: tuple[GoalEvent, ...] | None
    half_time: tuple[int, int] | None


NO_TIMELINE = Timeline(None, None, None)


def _claimed_kinds(ctx: ServiceContext, contract_id: int, user_id: int) -> Counter[str]:
    return Counter(ctx.db.scalars(select(GoalClaim.kind).where(
        GoalClaim.contract_id == contract_id, GoalClaim.user_id == user_id,
        GoalClaim.status == CONFIRMED_CLAIM)))


def _ordered(goals: list[MatchLiveGoal]) -> list[MatchLiveGoal]:
    """Orden cronológico: periodo, minuto acumulado, descuento y, a igualdad, el orden de anotación."""
    return sorted(goals, key=lambda g: (g.period, g.minute, g.added, g.id))


def _ended_live(ctx: ServiceContext, contract_id: int) -> MatchLive | None:
    """El registro en vivo terminado; uno sin terminar cuyo cierre automático venció cuenta como terminado."""
    live = ctx.db.scalar(select(MatchLive).where(MatchLive.contract_id == contract_id))
    if live is None or (live.ended_at is None and not auto_end_due(live.first_half_start, ctx.clock.now())):
        return None
    return live


def timeline(ctx: ServiceContext, contract_id: int, team_id: int, user_id: int,
             goals: int, scored: int, conceded: int) -> Timeline:
    live = _ended_live(ctx, contract_id)
    if live is None:
        return NO_TIMELINE
    rows = _ordered(active_goals(ctx, live.id))
    mine = sum(1 for g in rows if g.team_id == team_id)
    by_me = sum(1 for g in rows if g.team_id == team_id and g.scorer_id == user_id)
    if (mine, len(rows) - mine) != (scored, conceded) or by_me != goals:
        return NO_TIMELINE
    kinds = _claimed_kinds(ctx, contract_id, user_id)
    events = []
    for g in rows:
        own, me = g.team_id == team_id, g.scorer_id == user_id
        kind = g.kind if own and me and g.kind is not None and kinds[g.kind] > 0 else None
        if kind is not None:
            kinds[kind] -= 1
        events.append(GoalEvent(mine_team=own, by_me=own and me, period=g.period, minute=g.minute,
                                added=g.added, kind=kind, scorer=g.scorer_id))
    half = None
    if live.second_half_start is not None:
        first = [e for e in events if e.period == 1]
        half = (sum(1 for e in first if e.mine_team), sum(1 for e in first if not e.mine_team))
    return Timeline(half_minutes(LiveMode(live.mode)), tuple(events), half)
