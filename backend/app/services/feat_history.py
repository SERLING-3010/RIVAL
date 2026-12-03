"""Historial de partidos del jugador para las cartas de hazaña (Sprint 31).

Por cada partido confirmado con el jugador en la planilla, en orden: rival, resultado, sus goles, goles de
su equipo y recibidos, goles con tipo confirmados por el rival, la calificación que recibió y si hizo
check-in en la cancha.
"""

from dataclasses import dataclass

from sqlalchemy import select

from app.domain import attribute_rules
from app.domain.feat_rules import MatchRecord
from app.domain.result_rules import ResultStatus
from app.persistence.models_attributes import AttributeRating
from app.persistence.models_cards import GoalClaim
from app.persistence.models_contracts import MatchContract
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_matchday import MatchCheckIn
from app.persistence.models_results import MatchResult
from app.services.context import ServiceContext

CONFIRMED_CLAIM = "CONFIRMED"


@dataclass(frozen=True)
class Played:
    contract_id: int
    team_id: int
    record: MatchRecord


def _kinds(ctx: ServiceContext, user_id: int) -> dict[int, dict[str, int]]:
    out: dict[int, dict[str, int]] = {}
    for claim in ctx.db.scalars(select(GoalClaim).where(GoalClaim.user_id == user_id,
                                                        GoalClaim.status == CONFIRMED_CLAIM)):
        per = out.setdefault(claim.contract_id, {})
        per[claim.kind] = per.get(claim.kind, 0) + 1
    return out


def _stars(ctx: ServiceContext, user_id: int, position_kind: str) -> dict[int, dict[str, int]]:
    codes = attribute_rules.codes(position_kind)
    out = {}
    for rating in ctx.db.scalars(select(AttributeRating).where(AttributeRating.rated_id == user_id,
                                                               AttributeRating.rated_at.is_not(None))):
        stars = rating.stars()
        if stars:
            out[rating.contract_id] = dict(zip(codes, stars, strict=True))
    return out


def played(ctx: ServiceContext, user_id: int, position_kind: str) -> list[Played]:
    rows = ctx.db.execute(select(MatchAppearance, MatchContract, MatchResult)
                          .join(MatchContract, MatchContract.id == MatchAppearance.contract_id)
                          .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .where(MatchAppearance.user_id == user_id, MatchResult.status == ResultStatus.CONFIRMED)
                          .order_by(MatchResult.confirmed_at, MatchResult.id)).all()
    kinds, stars = _kinds(ctx, user_id), _stars(ctx, user_id, position_kind)
    checked = set(ctx.db.scalars(select(MatchCheckIn.contract_id).where(MatchCheckIn.user_id == user_id)))
    out = []
    for appearance, contract, result in rows:
        mine, theirs = result.host_score or 0, result.guest_score or 0
        opponent = contract.guest_team_id
        if appearance.team_id == contract.guest_team_id:
            mine, theirs, opponent = theirs, mine, contract.host_team_id
        letter = "W" if mine > theirs else "D" if mine == theirs else "L"
        record = MatchRecord(opponent_id=opponent, result=letter, goals=appearance.goals, scored=mine,
                             conceded=theirs, kinds=kinds.get(contract.id, {}), stars=stars.get(contract.id, {}),
                             checked_in=contract.id in checked)
        out.append(Played(contract.id, appearance.team_id, record))
    return out
