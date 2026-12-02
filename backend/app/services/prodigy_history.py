"""Contexto Prodigio: el historial de las leyendas más cartas, hazañas y check-ins del jugador."""

from dataclasses import fields

from sqlalchemy import func, select

from app.domain.event_rules import JUGADOR_MES, ONCE_ANIO
from app.domain.prodigy_rules import ProdigyContext
from app.persistence.models_cards import EventCard, FeatCard, SpecialCard
from app.persistence.models_matchday import MatchCheckIn
from app.services import legend_history
from app.services.context import ServiceContext

LEGEND_PREFIX = "LEYENDA_"


def _count(ctx: ServiceContext, model: type[FeatCard] | type[MatchCheckIn], user_id: int) -> int:
    return ctx.db.scalar(select(func.count()).select_from(model).where(model.user_id == user_id)) or 0


def context(ctx: ServiceContext, user_id: int) -> ProdigyContext:
    base = legend_history.context(ctx, user_id)
    events = list(ctx.db.execute(select(EventCard.code, EventCard.period_key).where(EventCard.user_id == user_id)))
    months = [key for code, key in events if code == JUGADOR_MES]
    once = [key for code, key in events if code == ONCE_ANIO]
    specials = ctx.db.scalars(select(SpecialCard.code).where(SpecialCard.user_id == user_id))
    return ProdigyContext(
        **{f.name: getattr(base, f.name) for f in fields(base)},
        once_anio=len(once), feat_cards=_count(ctx, FeatCard, user_id),
        legends_owned=frozenset(c for c in specials if c.startswith(LEGEND_PREFIX)),
        month_counts={m: months.count(m) for m in set(months)}, event_codes=frozenset(c for c, _ in events),
        check_ins=_count(ctx, MatchCheckIn, user_id),
        jm_years=frozenset(m[:4] for m in months), once_years=frozenset(y[:4] for y in once))
