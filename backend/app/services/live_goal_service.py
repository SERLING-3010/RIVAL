"""Goles en vivo (Sprint 39): cada equipo anota los suyos; el árbitro planillero, los de los dos.

El minuto lo calcula el servidor desde el inicio del periodo. En el entretiempo, el gol queda con la hora del
final del primer tiempo. Quitar un gol no lo borra: queda marcado y en la auditoría.
"""

from sqlalchemy import select

from app.domain.errors import ConflictError, DomainError, NotFoundError, PermissionDeniedError
from app.domain.live_rules import LiveMode, LivePhase, goal_minute, half_minutes
from app.domain.special_cards import GOAL_KINDS
from app.persistence.models_identity import UserAccount
from app.persistence.models_live import MatchLive, MatchLiveGoal
from app.persistence.models_teams import Team
from app.services import loan_service
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import load_contract
from app.services.live_access import controller_side, live_teams, staff_team
from app.services.live_service import get_live, phase


def eligible_ids(ctx: ServiceContext, contract_id: int, team_id: int) -> set[int]:
    """Miembros del equipo más quienes juegan con él este partido (préstamos y refuerzos), como la planilla."""
    team = ctx.db.get(Team, team_id)
    assert team is not None
    return {m.user_id for m in team.memberships} | loan_service.active_players(ctx, contract_id, team_id)


def _minute(live: MatchLive, now_or_break) -> tuple[int, int, int]:
    half = half_minutes(LiveMode(live.mode))
    if live.second_half_start is not None:
        return (2, *goal_minute(live.second_half_start, now_or_break, half, half or 0))
    at = live.first_half_end or now_or_break
    return (1, *goal_minute(live.first_half_start, at, half, 0))


def add(ctx: ServiceContext, actor: UserAccount, contract_id: int, team_id: int, scorer_id: int | None,
        kind: str | None) -> MatchLiveGoal:
    contract = load_contract(ctx, contract_id, lock=True)
    _side, is_referee = live_teams(ctx, contract, actor)
    live = get_live(ctx, contract.id)
    if live is None:
        raise ConflictError("LIVE_NOT_STARTED", "El partido en vivo aún no empieza.")
    if phase(live) == LivePhase.ENDED:
        raise ConflictError("LIVE_ALREADY_ENDED", "El partido en vivo ya terminó.")
    if team_id not in (contract.host_team_id, contract.guest_team_id):
        raise DomainError("LIVE_BAD_TEAM", "Ese equipo no juega este partido.")
    staff = staff_team(ctx, contract, actor)
    if not is_referee and (staff is None or staff[1] != team_id):
        raise PermissionDeniedError("LIVE_NOT_YOUR_TEAM", "Solo puedes anotar los goles de tu equipo.")
    if scorer_id is not None and scorer_id not in eligible_ids(ctx, contract.id, team_id):
        raise DomainError("LIVE_SCORER_NOT_IN_TEAM", "Ese jugador no juega con este equipo.")
    if kind is not None and kind not in GOAL_KINDS:
        raise DomainError("LIVE_BAD_KIND", "Ese tipo de gol no existe.")
    now = ctx.clock.now()
    period, minute, added = _minute(live, now)
    goal = MatchLiveGoal(live_id=live.id, team_id=team_id, scorer_id=scorer_id, kind=kind, period=period,
                         minute=minute, added=added, recorded_by=actor.id, recorded_at=now)
    ctx.db.add(goal)
    ctx.db.flush()
    record_event(ctx, action="LIVE_GOAL_ADDED", entity="match_contract", entity_id=contract.id,
                 initiated_by=actor.id, before=None,
                 after={"goal_id": goal.id, "team_id": team_id, "scorer_id": scorer_id, "minute": minute,
                        "added": added})
    return goal


def remove(ctx: ServiceContext, actor: UserAccount, goal_id: int) -> MatchLiveGoal:
    goal = ctx.db.get(MatchLiveGoal, goal_id)
    live = ctx.db.get(MatchLive, goal.live_id) if goal is not None else None
    if goal is None or live is None or goal.removed_at is not None:
        raise NotFoundError("LIVE_GOAL_NOT_FOUND", "Ese gol no existe.")
    contract = load_contract(ctx, live.contract_id, lock=True)
    live_teams(ctx, contract, actor)
    if get_live(ctx, contract.id) is not None and live.ended_at is not None:
        raise ConflictError("LIVE_ALREADY_ENDED", "El partido en vivo ya terminó.")
    if goal.recorded_by != actor.id:
        controller_side(ctx, contract, actor, ctx.clock.now(), live)
    goal.removed_at, goal.removed_by = ctx.clock.now(), actor.id
    ctx.db.flush()
    record_event(ctx, action="LIVE_GOAL_REMOVED", entity="match_contract", entity_id=contract.id,
                 initiated_by=actor.id, before={"goal_id": goal.id}, after=None)
    return goal


def active_goals(ctx: ServiceContext, live_id: int) -> list[MatchLiveGoal]:
    return list(ctx.db.scalars(select(MatchLiveGoal).where(
        MatchLiveGoal.live_id == live_id, MatchLiveGoal.removed_at.is_(None)).order_by(MatchLiveGoal.id)))
