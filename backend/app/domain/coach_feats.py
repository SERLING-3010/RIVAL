"""Hazañas del DT (Sprint 34, lista aprobada por el dueño el 29/11/2026).

Diez cartas que se ganan una vez y para siempre. Cada una suma +1 o +2 a los seis atributos del DT,
con tope de +10 entre todas. Como las del jugador (Sprint 31), las rachas cuentan partidos dirigidos
seguidos contra al menos 3 rivales distintos. Se guardan en `feat_card` con el prefijo DT_.
"""

from collections.abc import Callable
from dataclasses import dataclass

from app.domain.feat_cards import MAX_BONUS
from app.domain.feat_rules import MatchRecord, Progress, count, flag, streak, window


@dataclass(frozen=True)
class CoachCompetitions:
    """Lo que se calcula en el servicio: jugadores que mejoró y títulos."""

    improved_players: int = 0  # jugadores que subieron 5 de media o más mientras los dirigía
    league_champion: bool = False  # ganó una liga dirigiendo el 80 % de los partidos de su equipo
    cup_champion: bool = False  # ganó una copa dirigiendo todos los partidos de su equipo
    double: bool = False  # liga y copa en la misma temporada


Rule = Callable[[list[MatchRecord], CoachCompetitions], Progress]


@dataclass(frozen=True)
class CoachFeat:
    code: str
    bonus: int
    goal: str
    rule: Rule


def _leader(records: list[MatchRecord], _c: CoachCompetitions) -> Progress:
    """4,5★ de promedio de sus jugadores (liderazgo) en 10 partidos seguidos, todos calificados."""
    def metric(chunk: list[MatchRecord]) -> int:
        stars = [m.stars.get("LEA") for m in chunk]
        values = [s for s in stars if s is not None]
        return int(sum(values) / len(values) * 10) if len(values) == len(chunk) and values else 0
    raw = window(records, 10, metric, 45)
    return Progress(raw.current, 45, raw.reached)


CARDS: list[CoachFeat] = [
    CoachFeat("DT_ESTRATEGA", 1, "10 victorias en 15 partidos dirigidos",
              lambda r, _c: window(r, 15, count(lambda m: m.result == "W"), 10)),
    CoachFeat("DT_MURO", 1, "5 porterías a 0 seguidas de su equipo",
              lambda r, _c: streak(r, lambda m: m.conceded == 0, 5)),
    CoachFeat("DT_MAQUINA", 1, "Su equipo marca 3 o más en 5 partidos seguidos",
              lambda r, _c: streak(r, lambda m: m.scored >= 3, 5)),
    CoachFeat("DT_INVICTO", 2, "15 partidos dirigidos sin perder",
              lambda r, _c: streak(r, lambda m: m.result != "L", 15)),
    CoachFeat("DT_FORMADOR", 2, "5 de sus jugadores suben 5 de media o más",
              lambda _r, c: Progress(min(c.improved_players, 5), 5, c.improved_players >= 5)),
    CoachFeat("DT_LIDER", 2, "4,5★ de sus jugadores en 10 partidos seguidos", _leader),
    CoachFeat("DT_RELOJ", 1, "15 partidos con convocatoria y planilla completa",
              lambda r, _c: streak(r, lambda m: m.checked_in, 15)),
    CoachFeat("DT_LIGA", 2, "Ganar una liga dirigiendo el 80 % de los partidos", lambda _r, c: flag(c.league_champion)),
    CoachFeat("DT_COPA", 2, "Ganar una copa dirigiendo todos sus partidos", lambda _r, c: flag(c.cup_champion)),
    CoachFeat("DT_DOBLETE", 2, "Liga y copa en la misma temporada", lambda _r, c: flag(c.double)),
]
BY_CODE = {c.code: c for c in CARDS}


def bonus(codes: set[str]) -> int:
    return min(sum(BY_CODE[c].bonus for c in codes if c in BY_CODE), MAX_BONUS)
