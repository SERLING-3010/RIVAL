"""Atributos y media del jugador (Sprint 30): se recalculan repasando sus partidos confirmados en orden.

No se guarda el valor de cada atributo: se obtiene del historial (resultado de cada partido y la
calificación del compañero sorteado), así que siempre es el mismo y no se puede descuadrar. Quien ya
jugaba antes del Sprint 30 (`attribute_baseline`) arranca en la media que tenía con la fórmula anterior;
quien empieza arranca en 50 y calibra en sus primeros partidos.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select

from app.domain import attribute_rules, card_rules
from app.domain.attribute_rules import Attribute
from app.domain.result_rules import ResultStatus
from app.persistence.models_attributes import AttributeBaseline, AttributeRating
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_matchday import PlayerRating
from app.persistence.models_results import MatchResult
from app.services import feat_card_service
from app.services.context import ServiceContext


@dataclass(frozen=True)
class AttributeSheet:
    kind: str  # GK, DEF, MID o FWD
    attributes: list[Attribute]
    media: int
    calibration_left: int  # partidos de calibración que le quedan
    bonus: int = 0  # ventaja de las cartas de hazaña (Sprint 31), ya sumada a los atributos


@dataclass(frozen=True)
class _Match:
    contract_id: int
    result: str  # W, D o L
    goals: int
    confirmed_at: datetime


def _matches(ctx: ServiceContext, user_id: int) -> list[_Match]:
    rows = ctx.db.execute(select(MatchAppearance, MatchContract, MatchResult)
                          .join(MatchContract, MatchContract.id == MatchAppearance.contract_id)
                          .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .where(MatchAppearance.user_id == user_id, MatchResult.status == ResultStatus.CONFIRMED)
                          .order_by(MatchResult.confirmed_at, MatchResult.id)).all()
    out = []
    for appearance, contract, result in rows:
        mine, theirs = result.host_score or 0, result.guest_score or 0
        if appearance.team_id == contract.guest_team_id:
            mine, theirs = theirs, mine
        letter = "W" if mine > theirs else "D" if mine == theirs else "L"
        out.append(_Match(contract.id, letter, appearance.goals, result.confirmed_at))
    return out


def _legacy_media(ctx: ServiceContext, user_id: int, before: list[_Match], since: datetime) -> int:
    """La media con la fórmula anterior al Sprint 30, solo con lo jugado antes de `since`."""
    average, votes = ctx.db.execute(select(func.avg(PlayerRating.score), func.count(PlayerRating.id)).where(
        PlayerRating.rated_id == user_id, PlayerRating.created_at < since)).one()
    wins = sum(m.result == "W" for m in before)
    goals = sum(m.goals for m in before)
    return card_rules.media(len(before), wins, goals, float(average) if average is not None else None, int(votes))


def _stars(ctx: ServiceContext, user_id: int) -> dict[int, list[int]]:
    rows = ctx.db.scalars(select(AttributeRating).where(AttributeRating.rated_id == user_id,
                                                        AttributeRating.rated_at.is_not(None)))
    return {r.contract_id: stars for r in rows if (stars := r.stars())}


def sheet(ctx: ServiceContext, user_id: int, position: str | None = None, until: datetime | None = None,
          with_bonus: bool = True) -> AttributeSheet:
    """`until`: solo los partidos confirmados hasta esa fecha (Sprint 34, para medir cuánto mejoró)."""
    if position is None:
        user = ctx.db.get(UserAccount, user_id)
        position = user.position if user is not None else None
    position_kind = attribute_rules.kind(position)
    matches = [m for m in _matches(ctx, user_id) if until is None or m.confirmed_at <= until]
    baseline = ctx.db.get(AttributeBaseline, user_id)
    before = [m for m in matches if baseline is not None and m.confirmed_at < baseline.since]
    if before and baseline is not None:
        attrs = attribute_rules.start(position_kind, _legacy_media(ctx, user_id, before, baseline.since))
        replay, calibration = matches[len(before):], 0
    else:
        attrs, replay, calibration = attribute_rules.start(position_kind), matches, attribute_rules.CALIBRATION_MATCHES
    stars = _stars(ctx, user_id)
    for i, match in enumerate(replay):
        deltas = attribute_rules.match_deltas(match.result, stars.get(match.contract_id))
        before_media = attribute_rules.media(position_kind, attrs)  # la media antes del partido frena la subida
        attrs = [attribute_rules.step(a, d, i < calibration, before_media)
                 for a, d in zip(attrs, deltas, strict=True)]
    bonus = feat_card_service.bonus_of(ctx, user_id) if with_bonus else 0  # Sprint 31: tope +10, sin pasar de 99
    attrs = [Attribute(a.code, min(a.value + bonus, attribute_rules.MAX_VALUE), a.progress) for a in attrs]
    return AttributeSheet(position_kind, attrs, attribute_rules.media(position_kind, attrs),
                          max(calibration - len(replay), 0), bonus)


def media_of(ctx: ServiceContext, user_id: int, position: str | None = None) -> int:
    return sheet(ctx, user_id, position).media
