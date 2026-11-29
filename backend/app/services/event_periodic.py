"""Cartas de evento por periodo (Sprint 36), para una tarea diaria (`python -m app.tools.event_cards`).

Cada día revisa la semana, el mes y el año que ya terminaron, por ciudad. Como cada edición tiene su clave,
volver a correrlo no otorga nada dos veces.
- Figura de la Fecha: los 11 mejores de la semana.
- Jugador del Mes: el mejor del mes, con al menos 2 partidos.
- Revelación: quien más subió su media en el mes, con al menos 2 partidos.
- Once del Año: los 11 mejores del año, con al menos 10 partidos.
"""

from datetime import datetime, timedelta

from app.domain import event_rules as rules
from app.domain.event_rules import Played
from app.services import attribute_service, event_card_service, event_history
from app.services.clock import local_today
from app.services.context import ServiceContext


def _by_city(ctx: ServiceContext, start: datetime, end: datetime) -> dict[str, list[Played]]:
    return {city: event_history.played(ctx, start, end, city_key=city)
            for city in event_history.cities(ctx, start, end)}


def _revelation(ctx: ServiceContext, rows: list[Played], start: datetime, end: datetime) -> int | None:
    counts: dict[int, int] = {}
    for p in rows:
        counts[p.user_id] = counts.get(p.user_id, 0) + 1
    best, best_rise = None, 0
    for user_id in sorted(u for u, n in counts.items() if n >= rules.MONTH_MIN_MATCHES):
        before = attribute_service.sheet(ctx, user_id, until=start - timedelta(microseconds=1), with_bonus=False)
        after = attribute_service.sheet(ctx, user_id, until=end, with_bonus=False)
        if after.media - before.media > best_rise:
            best, best_rise = user_id, after.media - before.media
    return best


def run(ctx: ServiceContext) -> int:
    """Otorga lo que corresponda a los periodos cerrados. Devuelve cuántas cartas nuevas dio."""
    today, given = local_today(ctx.clock), 0
    start, end = rules.week_bounds(today)
    key, name = rules.week_key(start)
    for rows in _by_city(ctx, start, end).values():
        for user_id in rules.ranking(rows)[: rules.TOP_ELEVEN]:
            given += event_card_service.award(ctx, user_id, rules.FIGURA_FECHA, key, name)
    start, end = rules.month_bounds(today)
    key, name = rules.month_key(start)
    for rows in _by_city(ctx, start, end).values():
        top = rules.ranking(rows, rules.MONTH_MIN_MATCHES)
        if top:
            given += event_card_service.award(ctx, top[0], rules.JUGADOR_MES, key, name)
        rising = _revelation(ctx, rows, start, end)
        if rising is not None:
            given += event_card_service.award(ctx, rising, rules.REVELACION, key, name)
    start, end = rules.year_bounds(today)
    for rows in _by_city(ctx, start, end).values():
        for user_id in rules.ranking(rows, rules.YEAR_MIN_MATCHES)[: rules.TOP_ELEVEN]:
            given += event_card_service.award(ctx, user_id, rules.ONCE_ANIO, str(start.year), f"Año {start.year}")
    return given
