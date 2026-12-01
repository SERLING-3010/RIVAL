"""Lo que ve cada persona del partido en vivo (Sprint 39): reloj, marcador, goles y qué puede hacer."""

from dataclasses import dataclass
from datetime import datetime

from app.domain.errors import PermissionDeniedError
from app.domain.live_rules import LiveMode, durations, half_minutes
from app.persistence.models_identity import UserAccount
from app.services.context import ServiceContext
from app.services.contract_queries import load_contract
from app.services.live_access import controller_side, live_teams, staff_team
from app.services.live_goal_service import active_goals, eligible_ids
from app.services.live_service import get_live, phase


@dataclass(frozen=True)
class LiveGoalView:
    id: int
    team_id: int
    scorer_id: int | None
    scorer_name: str | None
    kind: str | None
    period: int
    minute: int
    added: int
    can_remove: bool


@dataclass(frozen=True)
class LiveView:
    contract_id: int
    mode: str
    phase: str
    half_minutes: int | None
    first_half_start: datetime
    first_half_end: datetime | None
    second_half_start: datetime | None
    ended_at: datetime | None
    auto_ended: bool
    started_by_name: str
    host_score: int
    guest_score: int
    goals: list[LiveGoalView]
    can_control: bool
    can_score_for: list[int]
    eligible: dict[int, list[tuple[int, str]]]  # por equipo que puede anotar: (id, nombre) de sus jugadores
    first_seconds: int | None
    second_seconds: int | None
    total_seconds: int | None
    server_now: datetime


def _name(ctx: ServiceContext, user_id: int | None) -> str | None:
    user = ctx.db.get(UserAccount, user_id) if user_id is not None else None
    return user.display_name if user is not None else None


def view(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> LiveView | None:
    contract = load_contract(ctx, contract_id)
    _side, is_referee = live_teams(ctx, contract, actor)
    live = get_live(ctx, contract.id)
    if live is None:
        return None
    now, ended = ctx.clock.now(), live.ended_at is not None
    try:
        controller_side(ctx, contract, actor, now, live)
        can_control = not ended
    except PermissionDeniedError:
        can_control = False
    staff = staff_team(ctx, contract, actor)
    teams = [contract.host_team_id, contract.guest_team_id]
    score_for = [] if ended else teams if is_referee else [staff[1]] if staff is not None else []
    goals = active_goals(ctx, live.id)
    eligible = {t: sorted(((u, _name(ctx, u) or "") for u in eligible_ids(ctx, contract.id, t)), key=lambda p: p[1])
                for t in score_for}
    first, second, total = (durations(live.first_half_start, live.first_half_end, live.second_half_start,
                                      live.ended_at) if live.ended_at is not None else (None, None, None))
    return LiveView(
        contract_id=contract.id, mode=live.mode, phase=phase(live).value, half_minutes=half_minutes(LiveMode(live.mode)),
        first_half_start=live.first_half_start, first_half_end=live.first_half_end,
        second_half_start=live.second_half_start, ended_at=live.ended_at, auto_ended=live.auto_ended,
        started_by_name=_name(ctx, live.started_by) or "",
        host_score=sum(g.team_id == contract.host_team_id for g in goals),
        guest_score=sum(g.team_id == contract.guest_team_id for g in goals),
        goals=[LiveGoalView(id=g.id, team_id=g.team_id, scorer_id=g.scorer_id, scorer_name=_name(ctx, g.scorer_id),
                            kind=g.kind, period=g.period, minute=g.minute, added=g.added,
                            can_remove=not ended and (g.recorded_by == actor.id or can_control)) for g in goals],
        can_control=can_control, can_score_for=score_for, eligible=eligible,
        first_seconds=first, second_seconds=second, total_seconds=total, server_now=now)
