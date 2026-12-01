"""Láminas de leyenda (Sprint 42): 10 objetivos por lámina sobre el historial del jugador, en orden.

El avance es lo mejor logrado (como `feat_rules`); rachas y ventanas exigen rivales distintos. En vivo: ver `objective`.
"""

from collections.abc import Callable, Hashable
from dataclasses import dataclass, field
from datetime import datetime, timedelta

from app.domain.feat_rules import MIN_RIVALS, Progress, flag
from app.domain.legend_record import GoalEvent, LegendRecord

Pred = Callable[[LegendRecord], bool]
Value = Callable[[LegendRecord], int]
Metric = Callable[[list[LegendRecord]], int]
Measure = Callable[[list[LegendRecord]], Progress]
TeamGoals = list[tuple[datetime, int, int]]  # (fecha, compañero, goles) de los demás jugadores del equipo
STARS_TO_TEN = 2.0  # la valoración llega de 1 a 5 estrellas; los objetivos hablan de notas sobre 10


@dataclass(frozen=True)
class LegendContext:
    records: list[LegendRecord]
    month_awards: set[str]  # meses («2026-11») con carta «Jugador del Mes»
    team_matches: dict[int, list[int]]  # por equipo, sus contratos confirmados en orden
    position: str | None
    teammate_goals: dict[int, TeamGoals] = field(default_factory=dict)  # por equipo, goles de los demás
    cup_conceded: dict[tuple[int, int], int] = field(default_factory=dict)  # (equipo, copa): goles recibidos


@dataclass(frozen=True)
class Objective:
    title: str
    live: bool
    measure: Callable[[LegendContext], Progress]


@dataclass(frozen=True)
class Legend:
    code: str
    title: str
    objectives: tuple[Objective, ...]
    positions: frozenset[str] | None = None  # tipos de `attribute_rules.kind` (GK, DEF…); None: todas


def objective(title: str, measure: Measure, live: bool = False) -> Objective:  # en vivo: solo con timeline
    if live:
        return Objective(title, True, lambda ctx: measure(live_records(ctx.records)))
    return Objective(title, False, lambda ctx: measure(ctx.records))


def varied(chunk: list[LegendRecord], rivals: int = MIN_RIVALS) -> bool:
    return len({r.opponent_id for r in chunk}) >= rivals


def streak_where(records: list[LegendRecord], pred: Pred, n: int, rivals: int = MIN_RIVALS) -> Progress:
    """n partidos seguidos que cumplen `pred`, con rivales distintos (nunca más que n)."""
    best, run, reached = 0, 0, False
    for i, r in enumerate(records):
        run = run + 1 if pred(r) else 0
        best = max(best, run)
        if run >= n and varied(records[i - n + 1:i + 1], min(rivals, n)):
            reached = True
    return Progress(min(best, n), n, reached)


def count_where(records: list[LegendRecord], pred: Pred, target: int) -> Progress:
    return sum_where(records, lambda r: int(pred(r)), target)


def sum_where(records: list[LegendRecord], value: Value, target: int) -> Progress:
    got = sum(value(r) for r in records)
    return Progress(min(got, target), target, got >= target)


def best_of(records: list[LegendRecord], value: Value, target: int) -> Progress:
    got = max((value(r) for r in records), default=0)
    return Progress(min(max(got, 0), target), target, got >= target)


def any_of(records: list[LegendRecord], pred: Pred) -> Progress:
    return flag(any(pred(r) for r in records))


def distinct(records: list[LegendRecord], pred: Pred, key: Callable[[LegendRecord], Hashable],
             target: int) -> Progress:
    got = len({key(r) for r in records if pred(r)})
    return Progress(min(got, target), target, got >= target)


def window_n(records: list[LegendRecord], n: int, metric: Metric, target: int) -> Progress:  # n seguidos
    best, reached = 0, False
    for start in range(max(len(records) - n, 0) + 1):
        chunk = records[start:start + n]
        value = metric(chunk)
        best = max(best, value)
        reached = reached or (len(chunk) == n and value >= target and varied(chunk))
    return Progress(min(best, target), target, reached)


def window_days(records: list[LegendRecord], days: int, metric: Metric, target: int,
                keep: Pred | None = None) -> Progress:
    """En alguna ventana de `days` días (inclusive), `metric` llega a `target`; `keep` corta la ventana."""
    best, reached = 0, False
    for i, first in enumerate(records):
        chunk: list[LegendRecord] = []
        for r in records[i:]:
            if r.played_at - first.played_at > timedelta(days=days) or (keep and not keep(r)):
                break
            chunk.append(r)
        value = metric(chunk) if chunk else 0
        best = max(best, value)
        reached = reached or (value >= target and varied(chunk))
    return Progress(min(best, target), target, reached)


def live_records(records: list[LegendRecord]) -> list[LegendRecord]:
    return [r for r in records if r.timeline is not None]


def team_goals(r: LegendRecord) -> list[GoalEvent]:
    return [e for e in r.timeline or () if e.mine_team]


def my_goals(r: LegendRecord) -> list[GoalEvent]:
    return [e for e in team_goals(r) if e.by_me]


def early(e: GoalEvent, minute: int) -> bool:
    """Gol del primer tiempo antes del minuto `minute` (el primer minuto es el 1)."""
    return e.period == 1 and e.added == 0 and e.minute < minute


def burst(events: list[GoalEvent], span: int) -> int:
    """Mayor cantidad de goles dentro de `span` minutos (el descuento suma al minuto)."""
    times = sorted(e.minute + e.added for e in events)
    best, lo = 0, 0
    for hi, t in enumerate(times):
        while t - times[lo] > span:
            lo += 1
        best = max(best, hi - lo + 1)
    return best


def won_final(r: LegendRecord) -> bool:
    return r.cup_final and r.cup_champion


def rating_at_least(minimum: float) -> Pred:
    return lambda r: r.stars_avg is not None and r.stars_avg * STARS_TO_TEN >= minimum
