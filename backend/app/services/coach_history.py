"""Partidos que dirigió un DT (Sprint 33): quién era el DT, el resultado y los hechos de cada partido.

El DT del partido se guarda al registrar la planilla (`mark`): es el miembro con rol DT de ese equipo
en ese momento, o el DT invitado que aceptó (Sprint 37). Si después cambia el DT, el partido sigue siendo
del que estaba.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from app.domain.coach_rules import CoachMatch
from app.domain.result_rules import ResultStatus
from app.domain.roles import TeamRole
from app.persistence.models_attributes import AttributeRating
from app.persistence.models_coach import CoachRating, MatchCoach
from app.persistence.models_contracts import MatchContract
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_matchday import CallUp, MatchCheckIn
from app.persistence.models_results import MatchResult
from app.persistence.models_teams import Team
from app.services import coach_guest_service
from app.services.context import ServiceContext
from app.services.contract_queries import get_version, terms_of


@dataclass(frozen=True)
class Coached:
    contract_id: int
    team_id: int
    opponent_id: int  # Sprint 34: las rachas piden rivales distintos
    confirmed_at: datetime
    match: CoachMatch


def mark(ctx: ServiceContext, contract_id: int, team: Team) -> None:
    # Sprint 37: si el DT del equipo cedió el partido a un DT invitado que aceptó, el DT es el invitado.
    coach = coach_guest_service.active_coach(ctx, contract_id, team.id) or next(
        (m.user_id for m in team.memberships if m.role == TeamRole.COACH), None)
    if coach is None or ctx.db.scalar(select(MatchCoach.id).where(
            MatchCoach.contract_id == contract_id, MatchCoach.team_id == team.id)) is not None:
        return
    try:
        with ctx.db.begin_nested():  # dos planillas a la vez no lo guardan dos veces
            ctx.db.add(MatchCoach(contract_id=contract_id, team_id=team.id, coach_id=coach,
                                  recorded_at=ctx.clock.now()))
    except IntegrityError:
        pass


def _team_stars(ctx: ServiceContext, contract_id: int, lineup: set[int]) -> float | None:
    rows = [r.stars() for r in ctx.db.scalars(select(AttributeRating).where(
        AttributeRating.contract_id == contract_id, AttributeRating.rated_id.in_(lineup),
        AttributeRating.rated_at.is_not(None)))]
    values = [v for s in rows if s for v in s]
    return sum(values) / len(values) if values else None


def _facts(ctx: ServiceContext, mc: MatchCoach, contract: MatchContract, result: MatchResult) -> CoachMatch:
    mine, theirs = result.host_score or 0, result.guest_score or 0
    if mc.team_id == contract.guest_team_id:
        mine, theirs = theirs, mine
    lineup = set(ctx.db.scalars(select(MatchAppearance.user_id).where(
        MatchAppearance.contract_id == contract.id, MatchAppearance.team_id == mc.team_id)))
    team = ctx.db.get(Team, mc.team_id)
    signed = contract.signed_version_id
    agreed = terms_of(get_version(ctx, signed)).players_per_side if signed else None  # Sprint 35
    per_side = agreed or (ctx.catalog.players_per_side(team.sport_code, team.modality_code) if team else None)
    checked = ctx.db.scalar(select(func.count()).select_from(MatchCheckIn).where(
        MatchCheckIn.contract_id == contract.id, MatchCheckIn.user_id.in_(lineup))) or 0
    lea = ctx.db.scalar(select(CoachRating.stars).where(CoachRating.contract_id == contract.id,
                                                        CoachRating.team_id == mc.team_id))
    called = ctx.db.scalar(select(CallUp.id).where(CallUp.contract_id == contract.id,
                                                   CallUp.team_id == mc.team_id).limit(1)) is not None
    return CoachMatch(result="W" if mine > theirs else "D" if mine == theirs else "L", scored=mine, conceded=theirs,
                      team_stars=_team_stars(ctx, contract.id, lineup), lea_stars=lea, called_up=called,
                      full_lineup=bool(lineup) and len(lineup) >= (per_side or 1),
                      checked_in=bool(lineup) and checked * 2 >= len(lineup))


def coached(ctx: ServiceContext, coach_id: int) -> list[Coached]:
    rows = ctx.db.execute(select(MatchCoach, MatchContract, MatchResult)
                          .join(MatchContract, MatchContract.id == MatchCoach.contract_id)
                          .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .where(MatchCoach.coach_id == coach_id, MatchResult.status == ResultStatus.CONFIRMED)
                          .order_by(MatchResult.confirmed_at, MatchResult.id)).all()
    return [Coached(c.id, mc.team_id, c.guest_team_id if mc.team_id == c.host_team_id else c.host_team_id,
                    r.confirmed_at, _facts(ctx, mc, c, r)) for mc, c, r in rows]
