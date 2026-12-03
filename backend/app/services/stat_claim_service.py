"""Asistencias, atajadas y penales atajados (cartas de 99): el DT o el capitán rival confirma cada anotación.

Una anotación rechazada o sin respuesta en 72 horas no cuenta. Cada decisión queda en la auditoría
con su nombre, igual que los goles con tipo.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import or_, select

from app.domain.errors import ConflictError, NotFoundError, PermissionDeniedError
from app.domain.special_cards import CLAIM_WINDOW
from app.persistence.models_cards import StatClaim
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.services import card_awards
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import load_contract, member_side, side_teams
from app.services.matchday_staff import staff_side

PENDING, CONFIRMED, REJECTED, EXPIRED = "PENDING", "CONFIRMED", "REJECTED", "EXPIRED"


@dataclass(frozen=True)
class StatClaimView:
    id: int
    team_id: int
    user_id: int
    display_name: str
    stat: str
    amount: int
    status: str  # PENDING, CONFIRMED, REJECTED o EXPIRED
    claimed_at: datetime
    can_decide: bool  # el actor es DT o capitán del rival y aún está a tiempo


@dataclass(frozen=True)
class MatchStats:
    assists: int = 0
    saves: int = 0
    penalties_saved: int = 0


_FIELD = {"ASSIST": "assists", "SAVE": "saves", "PENALTY_SAVED": "penalties_saved"}


def _status(claim: StatClaim, now: datetime) -> str:
    if claim.status == PENDING and claim.claimed_at + CLAIM_WINDOW <= now:
        return EXPIRED
    return claim.status


def _rival_staff_team(ctx: ServiceContext, contract_id: int, actor: UserAccount) -> int | None:
    """El equipo que el actor maneja en ese partido, o None si no es DT ni capitán."""
    try:
        return staff_side(ctx, load_contract(ctx, contract_id), actor)[1].id
    except (PermissionDeniedError, ConflictError):
        return None


def claims(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> list[StatClaimView]:
    contract = load_contract(ctx, contract_id)
    member_side(side_teams(ctx, contract), actor)  # 404 si no es de ninguno de los dos equipos
    mine = _rival_staff_team(ctx, contract_id, actor)
    now = ctx.clock.now()
    rows = ctx.db.execute(select(StatClaim, UserAccount.display_name)
                          .join(UserAccount, UserAccount.id == StatClaim.user_id)
                          .where(StatClaim.contract_id == contract_id).order_by(StatClaim.id)).all()
    return [StatClaimView(c.id, c.team_id, c.user_id, name, c.stat, c.amount, _status(c, now), c.claimed_at,
                          can_decide=mine is not None and mine != c.team_id and _status(c, now) == PENDING)
            for c, name in rows]


def decide(ctx: ServiceContext, actor: UserAccount, claim_id: int, accept: bool) -> StatClaim:
    found = ctx.db.get(StatClaim, claim_id)
    if found is None:
        raise NotFoundError("STAT_CLAIM_NOT_FOUND", "Esa anotación no existe.")
    # Primero el contrato y luego la anotación, en el mismo orden que la planilla (evita interbloqueos).
    contract = load_contract(ctx, found.contract_id, lock=True)
    claim = ctx.db.get(StatClaim, claim_id, with_for_update=True, populate_existing=True)
    if claim is None:  # la planilla se corrigió mientras tanto
        raise NotFoundError("STAT_CLAIM_NOT_FOUND", "Esa anotación no existe.")
    member_side(side_teams(ctx, contract), actor)
    _side, team = staff_side(ctx, contract, actor)
    if team.id == claim.team_id:
        raise PermissionDeniedError("RIVAL_ONLY", "Las asistencias y atajadas las confirma el equipo rival.")
    status = _status(claim, ctx.clock.now())
    if status == EXPIRED:
        raise ConflictError("STAT_CLAIM_EXPIRED", "Pasaron las 72 horas: esta anotación ya no se puede confirmar.")
    if status != PENDING:
        raise ConflictError("STAT_CLAIM_DECIDED", "Esta anotación ya fue confirmada o rechazada.")
    claim.status = CONFIRMED if accept else REJECTED
    claim.decided_by, claim.decided_at = actor.id, ctx.clock.now()
    ctx.db.flush()
    record_event(ctx, action="MATCH_STAT_CONFIRMED" if accept else "MATCH_STAT_REJECTED", entity="match_contract",
                 entity_id=claim.contract_id, initiated_by=claim.claimed_by, approved_by=actor.id,
                 before={"status": PENDING},
                 after={"claim_id": claim.id, "user_id": claim.user_id, "stat": claim.stat, "amount": claim.amount,
                        "status": claim.status})
    if accept:
        card_awards.refresh_players(ctx, [claim.user_id])
    return claim


def confirmed_stats(ctx: ServiceContext, user_id: int) -> dict[int, MatchStats]:
    """Anotaciones que el rival confirmó, por partido. Los partidos sin confirmadas no aparecen."""
    totals = dict[int, dict[str, int]]()
    for claim in ctx.db.scalars(select(StatClaim).where(StatClaim.user_id == user_id, StatClaim.status == CONFIRMED)):
        field = totals.setdefault(claim.contract_id, {})
        field[_FIELD[claim.stat]] = field.get(_FIELD[claim.stat], 0) + claim.amount
    return {contract_id: MatchStats(**fields) for contract_id, fields in totals.items()}


Row = tuple[str, str, str, str, int | None, datetime | None]


def awaiting(ctx: ServiceContext, staff_team_ids: list[int]) -> list[Row]:
    """Pendientes: partidos donde el rival anotó asistencias o atajadas que este equipo aún no responde."""
    if not staff_team_ids:
        return []
    now, per_contract = ctx.clock.now(), dict[int, datetime]()
    rows = ctx.db.execute(select(StatClaim, MatchContract)
                          .join(MatchContract, MatchContract.id == StatClaim.contract_id)
                          .where(StatClaim.status == PENDING, StatClaim.claimed_at > now - CLAIM_WINDOW,
                                 or_(MatchContract.host_team_id.in_(staff_team_ids),
                                     MatchContract.guest_team_id.in_(staff_team_ids))))
    for claim, contract in rows:
        mine = contract.host_team_id if contract.host_team_id in staff_team_ids else contract.guest_team_id
        if claim.team_id != mine:
            due = claim.claimed_at + CLAIM_WINDOW
            per_contract[contract.id] = min(due, per_contract.get(contract.id, due))
    return [("CONFIRM_MATCH_STATS", "Confirmar asistencias y atajadas",
             "El rival anotó asistencias o atajadas; confírmalas o recházalas.",
             "contract", contract_id, due) for contract_id, due in per_contract.items()]
