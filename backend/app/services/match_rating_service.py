"""Consulta del nivel de los equipos en cada partido confirmado."""

from sqlalchemy import select

from app.persistence.models_match_rating import MatchRating
from app.services.context import ServiceContext


def levels(ctx: ServiceContext, contract_ids: list[int]) -> dict[int, MatchRating]:
    if not contract_ids:
        return {}
    rows = ctx.db.scalars(select(MatchRating).where(MatchRating.contract_id.in_(contract_ids)))
    return {row.contract_id: row for row in rows}
