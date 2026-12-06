"""Consultas de apoyo del historial de láminas (Sprint 42): fechas, copas, refuerzos y datos de equipo."""

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import or_, select

from app.domain.event_rules import JUGADOR_MES, is_month_key
from app.domain.legend_rules import TeamGoals
from app.domain.loan_rules import LoanStatus
from app.domain.result_rules import ResultStatus
from app.persistence.models_cards import EventCard
from app.persistence.models_contracts import MatchContract, MatchContractVersion
from app.persistence.models_cup import CupMatch, LeagueCup
from app.persistence.models_guests import MatchGuest
from app.persistence.models_manager import MatchAppearance, PlayerLoan
from app.persistence.models_results import MatchResult
from app.services.context import ServiceContext
from app.services.contract_queries import terms_of

ACTIVE = "ACTIVE"


@dataclass(frozen=True)
class CupInfo:
    cup_id: int
    round: int
    final: bool
    semi: bool
    champion_team_id: int | None


def confirmed(ctx: ServiceContext, contract_ids: Iterable[int]) -> dict[int, MatchResult]:
    ids = list(contract_ids)
    rows = ctx.db.scalars(select(MatchResult).where(MatchResult.contract_id.in_(ids),
                                                    MatchResult.status == ResultStatus.CONFIRMED)) if ids else []
    return {r.contract_id: r for r in rows}


def kickoffs(ctx: ServiceContext, contracts: Iterable[MatchContract],
             results: dict[int, MatchResult]) -> dict[int, datetime]:
    """Hora pactada de la versión firmada; sin versión firmada, la hora de confirmación del resultado."""
    contracts = list(contracts)
    ids = [c.signed_version_id for c in contracts if c.signed_version_id is not None]
    versions = {v.id: v for v in ctx.db.scalars(select(MatchContractVersion)
                                                .where(MatchContractVersion.id.in_(ids)))} if ids else {}
    out: dict[int, datetime] = {}
    for c in contracts:
        version = versions.get(c.signed_version_id) if c.signed_version_id is not None else None
        at = terms_of(version).kickoff_at if version is not None else results[c.id].confirmed_at
        assert at is not None
        out[c.id] = at
    return out


def cups(ctx: ServiceContext, contract_ids: list[int]) -> dict[int, CupInfo]:
    if not contract_ids:
        return {}
    rows = ctx.db.execute(select(CupMatch, LeagueCup).join(LeagueCup, LeagueCup.id == CupMatch.cup_id)
                          .where(CupMatch.contract_id.in_(contract_ids))).all()
    return {m.contract_id: CupInfo(cup.id, m.round, m.round == cup.rounds, cup.rounds >= 2 and m.round == cup.rounds - 1,
                                    cup.champion_team_id)
            for m, cup in rows if m.contract_id is not None}


def guest_slots(ctx: ServiceContext, user_id: int) -> set[tuple[int, int]]:
    """(contrato, equipo) en que jugó como refuerzo o préstamo aceptado."""
    guests = ctx.db.execute(select(MatchGuest.contract_id, MatchGuest.team_id).where(
        MatchGuest.user_id == user_id, MatchGuest.status == ACTIVE)).all()
    loans = ctx.db.execute(select(PlayerLoan.contract_id, PlayerLoan.to_team_id).where(
        PlayerLoan.player_id == user_id, PlayerLoan.status == LoanStatus.ACTIVE)).all()
    return {(c, t) for c, t in [*guests, *loans]}


def month_awards(ctx: ServiceContext, user_id: int) -> set[str]:
    keys = ctx.db.scalars(select(EventCard.period_key).where(EventCard.user_id == user_id,
                                                             EventCard.code == JUGADOR_MES))
    return {k for k in keys if is_month_key(k)}


def _team_rows(ctx: ServiceContext, team_ids: set[int]) -> list[tuple[MatchContract, MatchResult]]:
    if not team_ids:
        return []
    rows = ctx.db.execute(select(MatchContract, MatchResult)
                          .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .where(or_(MatchContract.host_team_id.in_(team_ids),
                                     MatchContract.guest_team_id.in_(team_ids)),
                                 MatchResult.status == ResultStatus.CONFIRMED)
                          .order_by(MatchResult.confirmed_at, MatchResult.id)).all()
    return [(c, r) for c, r in rows]


def team_matches(ctx: ServiceContext, team_ids: set[int]) -> dict[int, list[int]]:
    out: dict[int, list[int]] = {t: [] for t in team_ids}
    for contract, _result in _team_rows(ctx, team_ids):
        for side in (contract.host_team_id, contract.guest_team_id):
            if side in out:
                out[side].append(contract.id)
    return out


def teammate_goals(ctx: ServiceContext, team_ids: set[int], user_id: int) -> dict[int, TeamGoals]:
    """Por equipo, (fecha, compañero, goles) de cada planilla confirmada; sin el propio jugador."""
    rows = _team_rows(ctx, team_ids)
    at = kickoffs(ctx, [c for c, _r in rows], {r.contract_id: r for _c, r in rows})
    out: dict[int, TeamGoals] = {t: [] for t in team_ids}
    if not rows:
        return out
    apps = ctx.db.scalars(select(MatchAppearance).where(MatchAppearance.contract_id.in_(list(at)),
                                                        MatchAppearance.team_id.in_(team_ids),
                                                        MatchAppearance.user_id != user_id)
                          .order_by(MatchAppearance.id))
    for a in apps:
        out[a.team_id].append((at[a.contract_id], a.user_id, a.goals))
    return {t: sorted(goals, key=lambda g: g[0]) for t, goals in out.items()}


def cup_conceded(ctx: ServiceContext, keys: set[tuple[int, int]]) -> dict[tuple[int, int], int]:
    """(equipo, copa): goles recibidos por el equipo en todos sus partidos confirmados de esa copa."""
    out = dict.fromkeys(keys, 0)
    for cup_id in {cup for _team, cup in keys}:
        rows = ctx.db.execute(select(MatchContract, MatchResult)
                              .join(CupMatch, CupMatch.contract_id == MatchContract.id)
                              .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                              .where(CupMatch.cup_id == cup_id, MatchResult.status == ResultStatus.CONFIRMED)).all()
        for contract, result in rows:
            sides = ((contract.host_team_id, result.guest_score), (contract.guest_team_id, result.host_score))
            for team, against in sides:
                if (team, cup_id) in out:
                    out[(team, cup_id)] += against or 0
    return out
