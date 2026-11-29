"""Calificación al compañero sorteado (Sprint 30; antes, valoraciones de 1 a 10 a todos, Sprint 10).

Con resultado confirmado y planilla, RIVAL sortea dentro de cada equipo a quién califica cada jugador:
todos califican a uno y todos reciben una calificación. Se califican los seis atributos del compañero
de 1 a 5 estrellas, hasta 48 horas después del partido. La nota es privada: la auditoría guarda que se
calificó, no cuánto; la ficha solo muestra el promedio (RTG) y cuántas calificaciones tiene.
"""

import random
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select

from app.domain import attribute_rules
from app.domain.errors import ConflictError, DomainError
from app.domain.matchday_rules import RATING_WINDOW, check_can_rate
from app.domain.result_rules import ResultStatus
from app.persistence.models_attributes import AttributeRating
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_matchday import PlayerRating
from app.persistence.models_teams import Team
from app.services import card_awards
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import get_version, load_contract, member_side, side_teams, terms_of
from app.services.result_queries import get_result

_RNG = random.SystemRandom()


@dataclass(frozen=True)
class RateableView:
    user_id: int
    display_name: str
    codes: list[str]  # los seis atributos que se califican, según su posición


def _context(
    ctx: ServiceContext, actor: UserAccount, contract_id: int, lock: bool = False
) -> tuple[MatchContract, Team, list[int], datetime]:
    contract = load_contract(ctx, contract_id, lock=lock)
    teams = side_teams(ctx, contract)
    guest_team = ctx.db.scalar(select(MatchAppearance.team_id).where(  # Sprint 32: préstamos y refuerzos
        MatchAppearance.contract_id == contract.id, MatchAppearance.user_id == actor.id))
    by_id = {t.id: t for t in teams.values()}
    team: Team = by_id[guest_team] if guest_team in by_id else teams[member_side(teams, actor)]
    result = get_result(ctx, contract.id)
    if result is None or result.status != ResultStatus.CONFIRMED or contract.signed_version_id is None:
        raise ConflictError("RESULT_NOT_CONFIRMED", "Se califica cuando el resultado está confirmado.")
    played = sorted(set(ctx.db.scalars(select(MatchAppearance.user_id).where(
        MatchAppearance.contract_id == contract.id, MatchAppearance.team_id == team.id))))
    return contract, team, played, terms_of(get_version(ctx, contract.signed_version_id)).kickoff_at


def _assignments(ctx: ServiceContext, contract_id: int, team_id: int) -> list[AttributeRating]:
    return list(ctx.db.scalars(select(AttributeRating).where(AttributeRating.contract_id == contract_id,
                                                             AttributeRating.team_id == team_id)))


def _ensure(ctx: ServiceContext, contract: MatchContract, team: Team, played: list[int]) -> list[AttributeRating]:
    """Hace el sorteo la primera vez que alguien del equipo lo necesita; después queda fijo."""
    rows = _assignments(ctx, contract.id, team.id)
    if rows or len(played) < 2:
        return rows
    load_contract(ctx, contract.id, lock=True)  # dos compañeros a la vez no sortean dos veces
    rows = _assignments(ctx, contract.id, team.id)
    if rows:
        return rows
    now = ctx.clock.now()
    for rater, rated in attribute_rules.assign(played, _RNG).items():
        ctx.db.add(AttributeRating(contract_id=contract.id, team_id=team.id, rater_id=rater, rated_id=rated,
                                   assigned_at=now))
    ctx.db.flush()
    return _assignments(ctx, contract.id, team.id)


def _mine(rows: list[AttributeRating], actor_id: int) -> AttributeRating | None:
    return next((r for r in rows if r.rater_id == actor_id), None)


def to_rate(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> list[RateableView]:
    """El compañero que le tocó al jugador, si aún no lo calificó y la ventana sigue abierta."""
    contract, team, played, kickoff = _context(ctx, actor, contract_id)
    if actor.id not in played or ctx.clock.now() > kickoff + RATING_WINDOW:
        return []
    mine = _mine(_ensure(ctx, contract, team, played), actor.id)
    if mine is None or mine.rated_at is not None:
        return []
    rated = ctx.db.get(UserAccount, mine.rated_id)
    assert rated is not None
    codes = list(attribute_rules.codes(attribute_rules.kind(rated.position)))
    return [RateableView(user_id=rated.id, display_name=rated.display_name, codes=codes)]


def rate(ctx: ServiceContext, actor: UserAccount, contract_id: int, rated_id: int, stars: list[int]) -> AttributeRating:
    contract, team, played, kickoff = _context(ctx, actor, contract_id, lock=True)
    check_can_rate(actor.id, rated_id, set(played), kickoff, ctx.clock.now())
    attribute_rules.validate_stars(stars)
    mine = _mine(_ensure(ctx, contract, team, played), actor.id)
    if mine is None or mine.rated_id != rated_id:
        raise DomainError("NOT_YOUR_ASSIGNMENT", "Solo calificas al compañero que RIVAL te asignó.")
    if mine.rated_at is not None:
        raise ConflictError("ALREADY_RATED", "Ya calificaste a tu compañero en este partido.")
    mine.s1, mine.s2, mine.s3, mine.s4, mine.s5, mine.s6 = stars
    mine.rated_at = ctx.clock.now()
    ctx.db.flush()
    record_event(ctx, action="PLAYER_RATED", entity="match_contract", entity_id=contract.id, initiated_by=actor.id,
                 after={"rated_id": rated_id})
    card_awards.refresh_players(ctx, [rated_id])  # la calificación mueve sus atributos y su media
    return mine


def summary(ctx: ServiceContext, user_id: int) -> tuple[float | None, int]:
    """RTG de 1 a 10: valoraciones anteriores al Sprint 30 y, de las nuevas, el promedio de estrellas × 2."""
    old_avg, old_votes = ctx.db.execute(select(func.avg(PlayerRating.score), func.count(PlayerRating.id)).where(
        PlayerRating.rated_id == user_id)).one()
    new = [r.stars() for r in ctx.db.scalars(select(AttributeRating).where(
        AttributeRating.rated_id == user_id, AttributeRating.rated_at.is_not(None)))]
    scores = [sum(s) / len(s) * 2 for s in new if s]
    votes = int(old_votes) + len(scores)
    if not votes:
        return None, 0
    total = (float(old_avg) * int(old_votes) if old_avg is not None else 0.0) + sum(scores)
    return round(total / votes, 1), votes
