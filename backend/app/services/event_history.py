"""Partidos confirmados para las cartas de evento (Sprint 36): por ciudad y por periodo, o de un contrato."""

from datetime import datetime

from sqlalchemy import select

from app.domain.event_rules import Played
from app.domain.result_rules import ResultStatus
from app.persistence.models_attributes import AttributeRating
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_results import MatchResult
from app.services.context import ServiceContext


def _stars(ctx: ServiceContext, contract_ids: set[int]) -> dict[tuple[int, int], float]:
    """Promedio de las seis estrellas que recibió cada jugador en cada partido."""
    out: dict[tuple[int, int], float] = {}
    if not contract_ids:
        return out
    for r in ctx.db.scalars(select(AttributeRating).where(AttributeRating.contract_id.in_(contract_ids),
                                                          AttributeRating.rated_at.is_not(None))):
        stars = r.stars()
        if stars:
            out[(r.rated_id, r.contract_id)] = sum(stars) / len(stars)
    return out


def played(ctx: ServiceContext, start: datetime | None = None, end: datetime | None = None,
           city_key: str | None = None, contract_ids: list[int] | None = None) -> list[Played]:
    stmt = (select(MatchAppearance, MatchContract, MatchResult)
            .join(MatchContract, MatchContract.id == MatchAppearance.contract_id)
            .join(MatchResult, MatchResult.contract_id == MatchContract.id)
            .join(UserAccount, UserAccount.id == MatchAppearance.user_id)
            .where(MatchResult.status == ResultStatus.CONFIRMED, UserAccount.deleted_at.is_(None)))
    if start is not None and end is not None:
        stmt = stmt.where(MatchResult.confirmed_at >= start, MatchResult.confirmed_at < end)
    if city_key is not None:
        stmt = stmt.where(UserAccount.city_key == city_key)
    if contract_ids is not None:
        stmt = stmt.where(MatchContract.id.in_(contract_ids))
    rows = ctx.db.execute(stmt.order_by(MatchResult.confirmed_at, MatchResult.id)).all()
    stars = _stars(ctx, {c.id for _a, c, _r in rows})
    out = []
    for appearance, contract, result in rows:
        mine, theirs = result.host_score or 0, result.guest_score or 0
        if appearance.team_id == contract.guest_team_id:
            mine, theirs = theirs, mine
        letter = "W" if mine > theirs else "D" if mine == theirs else "L"
        out.append(Played(appearance.user_id, contract.id, letter, appearance.goals,
                          stars.get((appearance.user_id, contract.id)), result.confirmed_at))
    return out


def cities(ctx: ServiceContext, start: datetime, end: datetime) -> list[str]:
    """Ciudades con partidos confirmados en el periodo."""
    stmt = (select(UserAccount.city_key).join(MatchAppearance, MatchAppearance.user_id == UserAccount.id)
            .join(MatchResult, MatchResult.contract_id == MatchAppearance.contract_id)
            .where(MatchResult.status == ResultStatus.CONFIRMED, MatchResult.confirmed_at >= start,
                   MatchResult.confirmed_at < end).distinct())
    return sorted(set(ctx.db.scalars(stmt)))
