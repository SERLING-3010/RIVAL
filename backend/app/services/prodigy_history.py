"""Contexto Prodigio: el historial de las leyendas más cartas, hazañas y check-ins del jugador."""

from dataclasses import fields

from sqlalchemy import func, select

from app.domain.event_rules import JUGADOR_MES, ONCE_ANIO, is_month_key, is_year_key
from app.domain.legend_rules import LegendContext
from app.domain.prodigy_rules import ProdigyContext
from app.domain.result_rules import ResultStatus
from app.persistence.models_cards import EventCard, FeatCard, SpecialCard
from app.persistence.models_cup import CupMatch
from app.persistence.models_matchday import MatchCheckIn
from app.persistence.models_results import MatchResult
from app.services import legend_history
from app.services.context import ServiceContext

LEGEND_PREFIX = "LEYENDA_"


def _count(ctx: ServiceContext, model: type[FeatCard], user_id: int) -> int:
    return ctx.db.scalar(select(func.count()).select_from(model).where(model.user_id == user_id)) or 0


def _cup_rounds(ctx: ServiceContext, keys: set[tuple[int, int]]) -> dict[tuple[int, int], frozenset[int]]:
    """(equipo, copa): rondas de los cruces de esa copa que el equipo jugó con resultado confirmado."""
    out: dict[tuple[int, int], set[int]] = {k: set() for k in keys}
    cups = {cup for _team, cup in keys}
    if cups:
        rows = ctx.db.execute(select(CupMatch.cup_id, CupMatch.round, CupMatch.host_team_id, CupMatch.guest_team_id)
                              .join(MatchResult, MatchResult.contract_id == CupMatch.contract_id)
                              .where(CupMatch.cup_id.in_(cups), MatchResult.status == ResultStatus.CONFIRMED))
        for cup_id, round_no, host, guest in rows:
            for team in (host, guest):
                if team is not None and (team, cup_id) in out:
                    out[(team, cup_id)].add(round_no)
    return {k: frozenset(v) for k, v in out.items()}


def context(ctx: ServiceContext, user_id: int, base: LegendContext | None = None) -> ProdigyContext:
    base = base or legend_history.context(ctx, user_id)
    events = list(ctx.db.execute(select(EventCard.code, EventCard.period_key).where(EventCard.user_id == user_id)))
    months = [key for code, key in events if code == JUGADOR_MES and is_month_key(key)]
    once = [key for code, key in events if code == ONCE_ANIO and is_year_key(key)]
    specials = ctx.db.scalars(select(SpecialCard.code).where(SpecialCard.user_id == user_id))
    return ProdigyContext(
        **{f.name: getattr(base, f.name) for f in fields(base)},
        once_anio=len(once), feat_cards=_count(ctx, FeatCard, user_id),
        legends_owned=frozenset(c for c in specials if c.startswith(LEGEND_PREFIX)),
        month_counts={m: months.count(m) for m in set(months)}, event_codes=frozenset(c for c, _ in events),
        checked_in=frozenset(ctx.db.scalars(select(MatchCheckIn.contract_id).where(MatchCheckIn.user_id == user_id))),
        jm_years=frozenset(m[:4] for m in months), once_years=frozenset(y[:4] for y in once),
        cup_rounds=_cup_rounds(ctx, {(r.team_id, r.cup_id) for r in base.records if r.cup_id is not None}))
