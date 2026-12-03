"""Rachas y ventanas de partidos para las cartas de hazaña (Sprint 31).

«Partidos seguidos» son los partidos confirmados del jugador con planilla, en orden. Una racha o ventana
solo cuenta si tiene al menos 3 rivales distintos: así nadie la arma jugando siempre contra el mismo
equipo amigo. El avance que se muestra es lo mejor que el jugador ha logrado hacia la meta.
"""

from collections.abc import Callable
from dataclasses import dataclass, field

MIN_RIVALS = 3


@dataclass(frozen=True)
class MatchRecord:
    opponent_id: int
    result: str  # W, D o L
    goals: int  # del jugador
    scored: int  # de su equipo
    conceded: int  # recibidos por su equipo
    kinds: dict[str, int] = field(default_factory=dict)  # goles con tipo confirmados por el rival
    stars: dict[str, int] = field(default_factory=dict)  # calificación recibida en ese partido, por atributo
    checked_in: bool = False


@dataclass(frozen=True)
class Progress:
    current: int
    target: int
    reached: bool


Pred = Callable[[MatchRecord], bool]
Metric = Callable[[list[MatchRecord]], int]


def _varied(window: list[MatchRecord]) -> bool:
    return len({m.opponent_id for m in window}) >= MIN_RIVALS


def streak(records: list[MatchRecord], pred: Pred, n: int) -> Progress:
    """n partidos seguidos que cumplen `pred`."""
    best, run, reached = 0, 0, False
    for i, record in enumerate(records):
        run = run + 1 if pred(record) else 0
        best = max(best, run)
        if run >= n and _varied(records[i - n + 1:i + 1]):
            reached = True
    return Progress(min(best, n), n, reached)


def window(records: list[MatchRecord], n: int, metric: Metric, target: int) -> Progress:
    """En algún tramo de n partidos seguidos, `metric` llega a `target`."""
    if not records:
        return Progress(0, target, False)
    best, reached = 0, False
    for start in range(max(len(records) - n, 0) + 1):
        chunk = records[start:start + n]
        value = metric(chunk)
        best = max(best, value)
        if len(chunk) == n and value >= target and _varied(chunk):
            reached = True
    return Progress(min(best, target), target, reached)


def total(records: list[MatchRecord], pred: Pred, target: int) -> Progress:
    count = sum(1 for m in records if pred(m))
    return Progress(min(count, target), target, count >= target and _varied(records))


def flag(done: bool) -> Progress:
    """Hazañas de una competencia (copa o liga): se cumplen o no."""
    return Progress(int(done), 1, done)


def count(pred: Pred) -> Metric:
    return lambda chunk: sum(1 for m in chunk if pred(m))


def add(value: Callable[[MatchRecord], int]) -> Metric:
    return lambda chunk: sum(value(m) for m in chunk)


def stars_at_least(codes: tuple[str, ...], minimum: float) -> Pred:
    """El partido tiene calificación y el promedio de esos atributos llega al mínimo."""
    def check(m: MatchRecord) -> bool:
        values = [m.stars[c] for c in codes if c in m.stars]
        return bool(values) and len(values) == len(codes) and sum(values) / len(values) >= minimum
    return check


def all_stars_at_least(minimum: float) -> Pred:
    return lambda m: bool(m.stars) and sum(m.stars.values()) / len(m.stars) >= minimum
