"""DT invitado (Sprint 37): el administrador del equipo trae a un DT libre para un partido y él decide.

Si el equipo tiene DT, solo su DT puede invitar (cede ese partido); si no, el capitán. Con la invitación
aceptada (ACTIVE), la planilla guarda al DT invitado como DT de ese partido (`coach_history.mark`).
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select

from app.domain.coach_guest_rules import check_free_coach
from app.domain.contract_rules import ContractStatus
from app.domain.errors import ConflictError, NotFoundError, PermissionDeniedError
from app.domain.guest_rules import OPEN_GUESTS, GuestStatus, check_open
from app.domain.matchday_rules import check_before_kickoff
from app.domain.roles import TeamRole, UserRole
from app.persistence.models_contracts import MatchContract
from app.persistence.models_guests import MatchCoachGuest
from app.persistence.models_identity import UserAccount
from app.persistence.models_teams import Team, TeamMembership
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import admin_side, is_admin_of, load_contract, side_teams
from app.services.loan_service import kickoff_of


@dataclass(frozen=True)
class CoachGuestView:
    id: int
    contract_id: int
    team: str
    coach_id: int
    coach_name: str
    status: str
    kickoff_at: datetime


def coaches_a_team(ctx: ServiceContext, user_id: int) -> bool:
    return ctx.db.scalar(select(TeamMembership.id).join(Team, Team.id == TeamMembership.team_id).where(
        TeamMembership.user_id == user_id, TeamMembership.role == TeamRole.COACH, Team.status == "ACTIVE")
        .limit(1)) is not None


def _check(ctx: ServiceContext, contract: MatchContract, coach: UserAccount) -> None:
    in_match = any(m.user_id == coach.id for t in side_teams(ctx, contract).values() for m in t.memberships)
    check_free_coach(any(r.role == UserRole.COACH for r in coach.roles), coaches_a_team(ctx, coach.id),
                     any(s.sport_code == contract.sport_code for s in coach.sports), in_match)


def _view(ctx: ServiceContext, g: MatchCoachGuest) -> CoachGuestView:
    team, coach, contract = ctx.db.get(Team, g.team_id), ctx.db.get(UserAccount, g.coach_id), ctx.db.get(
        MatchContract, g.contract_id)
    assert team and coach and contract
    return CoachGuestView(g.id, g.contract_id, team.name, coach.id, coach.display_name, g.status,
                          kickoff_of(ctx, contract))


def invite(ctx: ServiceContext, actor: UserAccount, contract_id: int, coach_id: int) -> CoachGuestView:
    contract = load_contract(ctx, contract_id, lock=True)
    _side, team = admin_side(ctx, contract, actor)  # con DT, el administrador es el DT: él cede el partido
    if contract.status == ContractStatus.CANCELLED:
        raise ConflictError("CONTRACT_CANCELLED", "Este partido fue cancelado.")
    check_before_kickoff(kickoff_of(ctx, contract), ctx.clock.now())
    coach = ctx.db.get(UserAccount, coach_id)
    if coach is None or coach.deleted_at is not None:
        raise NotFoundError("COACH_NOT_FOUND", "Ese DT no existe.")
    _check(ctx, contract, coach)
    open_rows = list(ctx.db.scalars(select(MatchCoachGuest).where(
        MatchCoachGuest.contract_id == contract.id, MatchCoachGuest.status.in_(OPEN_GUESTS))))
    if any(g.team_id == team.id for g in open_rows):
        raise ConflictError("COACH_GUEST_FULL", "Tu equipo ya tiene un DT invitado para este partido.")
    if any(g.coach_id == coach.id for g in open_rows):
        raise ConflictError("COACH_GUEST_ALREADY_OPEN", "Ese DT ya tiene una invitación para este partido.")
    guest = MatchCoachGuest(contract_id=contract.id, team_id=team.id, coach_id=coach.id,
                            status=GuestStatus.INVITED.value, invited_by=actor.id, invited_at=ctx.clock.now())
    ctx.db.add(guest)
    ctx.db.flush()
    record_event(ctx, action="COACH_GUEST_INVITED", entity="match_contract", entity_id=contract.id,
                 initiated_by=actor.id, after={"coach_guest_id": guest.id, "coach_id": coach.id, "team_id": team.id})
    return _view(ctx, guest)


def _load(ctx: ServiceContext, guest_id: int) -> tuple[MatchCoachGuest, MatchContract]:
    guest = ctx.db.get(MatchCoachGuest, guest_id)
    if guest is None:
        raise NotFoundError("COACH_GUEST_NOT_FOUND", "Esa invitación no existe.")
    contract = load_contract(ctx, guest.contract_id, lock=True)
    ctx.db.refresh(guest)  # con el contrato bloqueado, el estado ya no cambia por otra petición
    check_open(guest.status)
    check_before_kickoff(kickoff_of(ctx, contract), ctx.clock.now())
    return guest, contract


def _close(ctx: ServiceContext, guest: MatchCoachGuest, status: GuestStatus, action: str,
           actor_id: int) -> CoachGuestView:
    guest.status, guest.decided_at = status.value, ctx.clock.now()
    ctx.db.flush()
    record_event(ctx, action=action, entity="match_contract", entity_id=guest.contract_id, initiated_by=actor_id,
                 after={"coach_guest_id": guest.id, "status": guest.status})
    return _view(ctx, guest)


def decide(ctx: ServiceContext, actor: UserAccount, guest_id: int, accept: bool) -> CoachGuestView:
    guest, contract = _load(ctx, guest_id)
    if guest.coach_id != actor.id:
        raise PermissionDeniedError("COACH_GUEST_ONLY", "Solo el DT invitado acepta o rechaza.")
    if guest.status != GuestStatus.INVITED or contract.status == ContractStatus.CANCELLED:
        raise ConflictError("GUEST_CLOSED", "Esta invitación ya está cerrada.")
    if not accept:
        return _close(ctx, guest, GuestStatus.DECLINED, "COACH_GUEST_DECLINED", actor.id)
    _check(ctx, contract, actor)  # pudo empezar a dirigir un equipo después
    return _close(ctx, guest, GuestStatus.ACTIVE, "COACH_GUEST_ACCEPTED", actor.id)


def cancel(ctx: ServiceContext, actor: UserAccount, guest_id: int) -> CoachGuestView:
    guest, _contract = _load(ctx, guest_id)
    team = ctx.db.get(Team, guest.team_id)
    if actor.id != guest.coach_id and (team is None or not is_admin_of(team, actor)):
        raise PermissionDeniedError("GUEST_PARTIES_ONLY", "Solo el administrador del equipo o el DT lo cancelan.")
    return _close(ctx, guest, GuestStatus.CANCELLED, "COACH_GUEST_CANCELLED", actor.id)


def for_contract(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> list[CoachGuestView]:
    contract = load_contract(ctx, contract_id)
    _side, team = admin_side(ctx, contract, actor)
    rows = ctx.db.scalars(select(MatchCoachGuest).where(
        MatchCoachGuest.contract_id == contract.id, MatchCoachGuest.team_id == team.id).order_by(MatchCoachGuest.id))
    return [_view(ctx, g) for g in rows]


def mine(ctx: ServiceContext, actor: UserAccount) -> list[CoachGuestView]:
    """Mis invitaciones abiertas como DT de partidos que no han empezado."""
    now = ctx.clock.now()
    rows = ctx.db.scalars(select(MatchCoachGuest).where(
        MatchCoachGuest.coach_id == actor.id, MatchCoachGuest.status.in_(OPEN_GUESTS)).order_by(MatchCoachGuest.id))
    return [v for v in (_view(ctx, g) for g in rows) if v.kickoff_at > now]


def active_coach(ctx: ServiceContext, contract_id: int, team_id: int) -> int | None:
    """El DT invitado que aceptó dirigir a ese equipo en ese partido, si hay."""
    return ctx.db.scalar(select(MatchCoachGuest.coach_id).where(
        MatchCoachGuest.contract_id == contract_id, MatchCoachGuest.team_id == team_id,
        MatchCoachGuest.status == GuestStatus.ACTIVE.value))
