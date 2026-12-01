"""Objetivos de conteo de las láminas de leyenda: totales y ventanas (Sprint 42, regla K).

Como en las rachas, un total no se completa contra un solo rival amigo: entre los partidos que suman al
objetivo tiene que haber al menos 3 rivales distintos (o tantos como el objetivo, si pide menos de 3). Las
ventanas por fecha recorren los partidos por fecha jugada, no por orden de confirmación.
"""

from datetime import timedelta

from app.domain.feat_rules import MIN_RIVALS, Progress
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import Metric, Pred, Value, varied


def enough_rivals(counted: list[LegendRecord], target: int) -> bool:
    """Rivales distintos suficientes entre los partidos que suman al objetivo."""
    return varied(counted, min(MIN_RIVALS, target))


def count_where(records: list[LegendRecord], pred: Pred, target: int) -> Progress:
    return sum_where(records, lambda r: int(pred(r)), target)


def sum_where(records: list[LegendRecord], value: Value, target: int) -> Progress:
    got = sum(value(r) for r in records)
    reached = got >= target and enough_rivals([r for r in records if value(r) > 0], target)
    return Progress(min(got, target), target, reached)


def window_n(records: list[LegendRecord], n: int, metric: Metric, target: int, *, counts: Pred) -> Progress:
    """En n partidos seguidos, `metric` llega a `target`; `counts` dice qué partidos suman (para los rivales)."""
    best, reached = 0, False
    for start in range(max(len(records) - n, 0) + 1):
        chunk = records[start:start + n]
        value = metric(chunk)
        best = max(best, value)
        reached = reached or (len(chunk) == n and value >= target
                              and enough_rivals([r for r in chunk if counts(r)], target))
    return Progress(min(best, target), target, reached)


def window_days(records: list[LegendRecord], days: int, metric: Metric, target: int, *, counts: Pred,
                keep: Pred | None = None) -> Progress:
    """En alguna ventana de `days` días (inclusive), `metric` llega a `target`; `keep` corta la ventana."""
    ordered = sorted(records, key=lambda r: r.played_at)
    best, reached = 0, False
    for i, first in enumerate(ordered):
        chunk: list[LegendRecord] = []
        for r in ordered[i:]:
            if r.played_at - first.played_at > timedelta(days=days) or (keep and not keep(r)):
                break
            chunk.append(r)
        value = metric(chunk) if chunk else 0
        best = max(best, value)
        reached = reached or (value >= target and enough_rivals([r for r in chunk if counts(r)], target))
    return Progress(min(best, target), target, reached)
