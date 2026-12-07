"""Ayudas para los casos de la familia 99: `(n, contexto que lo cumple, contexto al que le falta un elemento)`."""

from app.domain.elite99_rules import Elite99Context
from app.domain.legend_record import LegendRecord
from tests.domain.legend_helpers import many, rec

Case = tuple[int, Elite99Context, Elite99Context]


def short(n: int, last: dict[str, object], **kw: object) -> list[LegendRecord]:
    """`n` partidos como `many(n, **kw)`, pero el último cambia con `last`: es el que no suma."""
    return [*many(n - 1, **kw), rec(day=n - 1, rival=(n - 1) % 3, **{**kw, **last})]  # type: ignore[arg-type]


def leagues_of(n: int) -> frozenset[int]:
    return frozenset(range(1, n + 1))


def cups(n: int, champions: int) -> list[LegendRecord]:
    """`n` copas distintas, una por partido; las primeras `champions` las ganó su equipo."""
    return [rec(day=i, rival=i % 3, cup_id=i + 1, cup_champion=i < champions) for i in range(n)]


def contracts(records: list[LegendRecord]) -> list[int]:
    return [r.contract_id for r in records]


def rivals(n: int, repeat: bool = False) -> list[LegendRecord]:
    """`n` partidos con gol, cada uno contra un rival distinto; con `repeat`, el último repite el primer rival."""
    return [rec(day=i, rival=0 if repeat and i == n - 1 else i) for i in range(n)]
