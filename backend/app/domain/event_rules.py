"""Cartas de evento (Sprint 36, diseños aprobados en el lienzo): se ganan por lo que pasa en la cancha.

Cada edición es una carta nueva y para siempre (la Figura de la Fecha 48 y la de la 49 son dos cartas).
La carta guarda la media, los atributos y los hechos del jugador en el momento en que la ganó; no tiene
bono. Nada se compra ni sale al azar. Los criterios son [SUPUESTO] ajustable con el piloto.
"""

from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone

COLOMBIA_TZ = timezone(timedelta(hours=-5), name="America/Bogota")  # como en services/clock.py

FIGURA_FECHA, JUGADOR_MES, ONCE_TEMPORADA, ONCE_ANIO = "FIGURA_FECHA", "JUGADOR_MES", "ONCE_TEMPORADA", "ONCE_ANIO"
DUELO, CAMINO_COPA, MOMENTO, ROMPE_RECORDS = "DUELO", "CAMINO_COPA", "MOMENTO", "ROMPE_RECORDS"
REVELACION, DUPLA, LEYENDA = "REVELACION", "DUPLA", "LEYENDA"
CODES = (FIGURA_FECHA, JUGADOR_MES, ONCE_TEMPORADA, ONCE_ANIO, DUELO, CAMINO_COPA, MOMENTO, ROMPE_RECORDS,
         REVELACION, DUPLA, LEYENDA)

TOP_ELEVEN = 11
MONTH_MIN_MATCHES, YEAR_MIN_MATCHES = 2, 10
RECORD_MIN_GOALS, DUPLA_GOALS, LEGEND_MATCHES, LEGEND_TITLES = 4, 10, 100, 3
MONTHS = ("Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre",
          "Noviembre", "Diciembre")


@dataclass(frozen=True)
class Played:
    """Un partido confirmado de un jugador, con lo que cuenta para las cartas de evento."""

    user_id: int
    contract_id: int
    result: str  # W, D o L
    goals: int
    stars: float | None  # promedio de las estrellas que recibió en ese partido
    when: datetime


def match_score(p: Played) -> float:
    """Puntaje de un partido: victoria 3, empate 1, cada gol 2 y el promedio de estrellas que recibió."""
    return {"W": 3.0, "D": 1.0, "L": 0.0}[p.result] + 2.0 * p.goals + (p.stars or 0.0)


def ranking(rows: list[Played], min_matches: int = 1) -> list[int]:
    """Jugadores ordenados por puntaje total (desempate: goles y menos partidos jugados)."""
    total: dict[int, list[float]] = {}
    for p in rows:
        t = total.setdefault(p.user_id, [0.0, 0.0, 0.0])
        t[0], t[1], t[2] = t[0] + match_score(p), t[1] + p.goals, t[2] + 1
    eligible = [(u, t) for u, t in total.items() if t[2] >= min_matches and t[0] > 0]
    return [u for u, _t in sorted(eligible, key=lambda x: (-x[1][0], -x[1][1], x[1][2], x[0]))]


def local(when: datetime) -> datetime:
    return when.astimezone(COLOMBIA_TZ)


def week_key(when: datetime) -> tuple[str, str]:
    """(clave, nombre) de la fecha (semana ISO, de lunes a domingo, hora de Colombia)."""
    year, week, _ = local(when).isocalendar()
    return f"{year}-W{week:02d}", f"Fecha {week}"


def month_key(when: datetime) -> tuple[str, str]:
    d = local(when)
    return f"{d.year}-{d.month:02d}", f"{MONTHS[d.month - 1]} {d.year}"


def week_bounds(today: date) -> tuple[datetime, datetime]:
    """La semana que terminó: del lunes anterior a este lunes, en hora de Colombia."""
    monday = today - timedelta(days=today.weekday())
    start = datetime.combine(monday - timedelta(days=7), datetime.min.time(), COLOMBIA_TZ)
    return start, start + timedelta(days=7)


def month_bounds(today: date) -> tuple[datetime, datetime]:
    """El mes que terminó."""
    first = today.replace(day=1)
    prev = (first - timedelta(days=1)).replace(day=1)
    return (datetime.combine(prev, datetime.min.time(), COLOMBIA_TZ),
            datetime.combine(first, datetime.min.time(), COLOMBIA_TZ))


def year_bounds(today: date) -> tuple[datetime, datetime]:
    """El año que terminó (se otorga desde el 1 de enero)."""
    return (datetime(today.year - 1, 1, 1, tzinfo=COLOMBIA_TZ), datetime(today.year, 1, 1, tzinfo=COLOMBIA_TZ))


def moment_feats(goals: int, kinds: set[str], cup_final: bool) -> list[tuple[str, str]]:
    """(clave, nombre) de las hazañas de un partido: manita, póker, chilena, olímpico o gol en la final de copa."""
    feats = []
    if goals >= 5:
        feats.append(("MANITA", "Manita"))
    elif goals == 4:
        feats.append(("POKER", "Póker"))
    if "CHILENA" in kinds:
        feats.append(("CHILENA", "Gol de chilena"))
    if "OLIMPICO" in kinds:
        feats.append(("OLIMPICO", "Gol olímpico"))
    if cup_final and goals > 0:
        feats.append(("FINAL", "Gol en la final de copa"))
    return feats


def is_month_key(key: str) -> bool:
    """«2026-11»: período de una carta mensual. Las de muestra («DEMO-…») no cuentan."""
    year, _, month = key.partition("-")
    return len(year) == 4 and year.isdigit() and month.isdigit() and 1 <= int(month) <= 12


def is_year_key(key: str) -> bool:
    """«2026» o «2026-…»: período de una carta anual."""
    return len(key) >= 4 and key[:4].isdigit() and (len(key) == 4 or key[4] == "-")
