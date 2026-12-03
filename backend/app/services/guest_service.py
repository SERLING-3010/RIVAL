"""Refuerzos (Sprint 32): el equipo invita a un agente libre a un partido y él decide.

Con la invitación aceptada (ACTIVE), el jugador entra a la convocatoria y a la planilla de ese partido
como si fuera del equipo, igual que un préstamo, y su ficha progresa con ese partido. No se une al equipo.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select

from app.domain.contract_rules import ContractStatus
from app.domain.errors import ConflictError, NotFoundError, PermissionDeniedError
from app.domain.guest_rules import OPEN_GUESTS, GuestStatus, check_free_agent, check_open, check_room
from app.domain.matchday_rules import check_before_kickoff
from app.domain.roles import UserRole
from app.persistence.models_contracts import MatchContract
from app.persistence.models_guests import MatchGuest
from app.persistence.models_identity import UserAccount
from app.persistence.models_teams import Team, TeamMembership
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import admin_side, is_admin_of, load_contract
from app.services.loan_service import kickoff_of


@dataclass(frozen=True)
class GuestView:
    id: int
    contract_id: int
    team: str
    user_id: int
    player_name: str
    status: str
    kickoff_at: datetime


def has_team(ctx: ServiceContext, user_id: int) -> bool:
    return ctx.db.scalar(select(TeamMembership.id).join(Team, Team.id == TeamMembership.team_id).where(
        TeamMembership.user_id == user_id, Team.status == "ACTIVE").limit(1)) is not None


def _view(ctx: ServiceContext, g: MatchGuest) -> GuestView:
    team, player, contract = ctx.db.get(Team, g.team_id), ctx.db.get(UserAccount, g.user_id), ctx.db.get(
        MatchContract, g.contract_id)
    assert team and player and contract
    return GuestView(g.id, g.contract_id, team.name, player.id, player.display_name, g.status,
                     kickoff_of(ctx, contract))


def invite(ctx: ServiceContext, actor: UserAccount, contract_id: int, user_id: int) -> GuestView:
    contract = load_contract(ctx, contract_id, lock=True)
    _side, team = admin_side(ctx, contract, actor)
    if contract.status == ContractStatus.CANCELLED:
        raise ConflictError("CONTRACT_CANCELLED", "Este partido fue cancelado.")
    check_before_kickoff(kickoff_of(ctx, contract), ctx.clock.now())
    player = ctx.db.get(UserAccount, user_id)
    if player is None or player.deleted_at is not None:
        raise NotFoundError("PLAYER_NOT_FOUND", "Ese jugador no existe.")
    check_free_agent(any(r.role == UserRole.PLAYER for r in player.roles), has_team(ctx, user_id),
                     any(s.sport_code == contract.sport_code for s in player.sports))
    if ctx.db.scalar(select(MatchGuest.id).where(MatchGuest.contract_id == contract.id, MatchGuest.user_id == user_id,
                                                 MatchGuest.status.in_(OPEN_GUESTS))) is not None:
        raise ConflictError("GUEST_ALREADY_OPEN", "Ese jugador ya tiene una invitación para este partido.")
    check_room(ctx.db.scalar(select(func.count()).select_from(MatchGuest).where(
        MatchGuest.contract_id == contract.id, MatchGuest.team_id == team.id,
        MatchGuest.status.in_(OPEN_GUESTS))) or 0)
    guest = MatchGuest(contract_id=contract.id, team_id=team.id, user_id=user_id, status=GuestStatus.INVITED.value,
                       invited_by=actor.id, invited_at=ctx.clock.now())
    ctx.db.add(guest)
    ctx.db.flush()
    record_event(ctx, action="GUEST_INVITED", entity="match_contract", entity_id=contract.id, initiated_by=actor.id,
                 after={"guest_id": guest.id, "user_id": user_id, "team_id": team.id})
    return _view(ctx, guest)


def _load(ctx: ServiceContext, guest_id: int) -> tuple[MatchGuest, MatchContract]:
    guest = ctx.db.get(MatchGuest, guest_id)
    if guest is None:
        raise NotFoundError("GUEST_NOT_FOUND", "Esa invitación no existe.")
    contract = load_contract(ctx, guest.contract_id, lock=True)
    ctx.db.refresh(guest)  # con el contrato bloqueado, el estado ya no cambia por otra petición
    check_open(guest.status)
    check_before_kickoff(kickoff_of(ctx, contract), ctx.clock.now())
    return guest, contract


def _close(ctx: ServiceContext, guest: MatchGuest, status: GuestStatus, action: str, actor_id: int) -> GuestView:
    guest.status, guest.decided_at = status.value, ctx.clock.now()
    ctx.db.flush()
    record_event(ctx, action=action, entity="match_contract", entity_id=guest.contract_id, initiated_by=actor_id,
                 after={"guest_id": guest.id, "status": guest.status})
    return _view(ctx, guest)


def decide(ctx: ServiceContext, actor: UserAccount, guest_id: int, accept: bool) -> GuestView:
    guest, contract = _load(ctx, guest_id)
    if guest.user_id != actor.id:
        raise PermissionDeniedError("GUEST_PLAYER_ONLY", "Solo el jugador invitado acepta o rechaza.")
    if guest.status != GuestStatus.INVITED or contract.status == ContractStatus.CANCELLED:
        raise ConflictError("GUEST_CLOSED", "Esta invitación ya está cerrada.")
    if accept:
        check_free_agent(True, has_team(ctx, actor.id), True)  # pudo unirse a un equipo después
        return _close(ctx, guest, GuestStatus.ACTIVE, "GUEST_ACCEPTED", actor.id)
    return _close(ctx, guest, GuestStatus.DECLINED, "GUEST_DECLINED", actor.id)


def cancel(ctx: ServiceContext, actor: UserAccount, guest_id: int) -> GuestView:
    guest, _contract = _load(ctx, guest_id)
    team = ctx.db.get(Team, guest.team_id)
    if actor.id != guest.user_id and (team is None or not is_admin_of(team, actor)):
        raise PermissionDeniedError("GUEST_PARTIES_ONLY", "Solo el administrador del equipo o el jugador lo cancelan.")
    return _close(ctx, guest, GuestStatus.CANCELLED, "GUEST_CANCELLED", actor.id)


def for_contract(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> list[GuestView]:
    contract = load_contract(ctx, contract_id)
    _side, team = admin_side(ctx, contract, actor)
    rows = ctx.db.scalars(select(MatchGuest).where(MatchGuest.contract_id == contract.id, MatchGuest.team_id == team.id)
                          .order_by(MatchGuest.id))
    return [_view(ctx, g) for g in rows]


def mine(ctx: ServiceContext, actor: UserAccount) -> list[GuestView]:
    """Mis invitaciones abiertas de partidos que no han empezado."""
    now = ctx.clock.now()
    rows = ctx.db.scalars(select(MatchGuest).where(MatchGuest.user_id == actor.id, MatchGuest.status.in_(OPEN_GUESTS))
                          .order_by(MatchGuest.id))
    return [v for v in (_view(ctx, g) for g in rows) if v.kickoff_at > now]
