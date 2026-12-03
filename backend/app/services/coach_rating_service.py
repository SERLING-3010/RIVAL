"""Liderazgo del DT (Sprint 33): un jugador de la planilla, sorteado, califica al DT de 1 a 5 estrellas.

El sorteo se hace la primera vez que alguien del equipo lo necesita y queda fijo. Hay 48 horas, como
para calificar a un compañero (Sprint 30). La nota es privada: la auditoría guarda que se calificó.
"""

import random
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.domain import coach_rules
from app.domain.errors import ConflictError, DomainError
from app.domain.matchday_rules import RATING_WINDOW
from app.domain.result_rules import ResultStatus
from app.persistence.models_coach import CoachRating, MatchCoach
from app.persistence.models_identity import UserAccount
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_results import MatchResult
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import get_version, load_contract, terms_of

_RNG = random.SystemRandom()


@dataclass(frozen=True)
class CoachToRate:
    contract_id: int
    coach_id: int
    coach_name: str
    kickoff_at: datetime


def _assignment(ctx: ServiceContext, contract_id: int, team_id: int) -> CoachRating | None:
    found = ctx.db.scalar(select(CoachRating).where(CoachRating.contract_id == contract_id,
                                                    CoachRating.team_id == team_id))
    if found is not None:
        return found
    coach = ctx.db.scalar(select(MatchCoach).where(MatchCoach.contract_id == contract_id,
                                                   MatchCoach.team_id == team_id))
    players = sorted(set(ctx.db.scalars(select(MatchAppearance.user_id).where(
        MatchAppearance.contract_id == contract_id, MatchAppearance.team_id == team_id))) - {
        coach.coach_id if coach else 0})
    if coach is None or not players:
        return None
    try:
        with ctx.db.begin_nested():  # dos compañeros a la vez no sortean dos veces
            ctx.db.add(CoachRating(contract_id=contract_id, team_id=team_id, coach_id=coach.coach_id,
                                   rater_id=_RNG.choice(players), assigned_at=ctx.clock.now()))
    except IntegrityError:
        pass
    return ctx.db.scalar(select(CoachRating).where(CoachRating.contract_id == contract_id,
                                                   CoachRating.team_id == team_id))


def _mine(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> tuple[CoachRating | None, datetime]:
    contract = load_contract(ctx, contract_id)
    result = ctx.db.scalar(select(MatchResult).where(MatchResult.contract_id == contract.id))
    team_id = ctx.db.scalar(select(MatchAppearance.team_id).where(
        MatchAppearance.contract_id == contract.id, MatchAppearance.user_id == actor.id))
    if (result is None or result.status != ResultStatus.CONFIRMED or team_id is None
            or contract.signed_version_id is None):
        raise ConflictError("RESULT_NOT_CONFIRMED", "Se califica al DT con el resultado confirmado y la planilla.")
    kickoff = terms_of(get_version(ctx, contract.signed_version_id)).kickoff_at
    return _assignment(ctx, contract.id, team_id), kickoff


def to_rate(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> list[CoachToRate]:
    rating, kickoff = _mine(ctx, actor, contract_id)
    if rating is None or rating.rater_id != actor.id or rating.rated_at is not None:
        return []
    if ctx.clock.now() > kickoff + RATING_WINDOW:
        return []
    coach = ctx.db.get(UserAccount, rating.coach_id)
    assert coach is not None
    return [CoachToRate(contract_id, coach.id, coach.display_name, kickoff)]


def rate(ctx: ServiceContext, actor: UserAccount, contract_id: int, stars: int) -> CoachRating:
    coach_rules.check_stars(stars)
    load_contract(ctx, contract_id, lock=True)
    rating, kickoff = _mine(ctx, actor, contract_id)
    if rating is None or rating.rater_id != actor.id:
        raise DomainError("NOT_YOUR_ASSIGNMENT", "Solo califica al DT el jugador que RIVAL sorteó.")
    if rating.rated_at is not None:
        raise ConflictError("ALREADY_RATED", "Ya calificaste a tu DT en este partido.")
    if ctx.clock.now() > kickoff + RATING_WINDOW:
        raise ConflictError("RATING_WINDOW_CLOSED", "Las calificaciones se hacen hasta 48 horas después del partido.")
    rating.stars, rating.rated_at = stars, ctx.clock.now()
    ctx.db.flush()
    record_event(ctx, action="COACH_RATED", entity="match_contract", entity_id=contract_id, initiated_by=actor.id,
                 after={"coach_id": rating.coach_id})
    return rating


def pending_rows(ctx: ServiceContext, actor: UserAccount) -> list[CoachToRate]:
    """Pendientes: partidos recientes en que me tocó calificar al DT."""
    since = ctx.clock.now() - RATING_WINDOW - RATING_WINDOW  # el saque inicial pudo ser antes de confirmar
    ids = ctx.db.scalars(select(MatchAppearance.contract_id).join(
        MatchResult, MatchResult.contract_id == MatchAppearance.contract_id).where(
        MatchAppearance.user_id == actor.id, MatchResult.status == ResultStatus.CONFIRMED,
        MatchResult.confirmed_at >= since))
    return [item for cid in sorted(set(ids)) for item in to_rate(ctx, actor, cid)]
