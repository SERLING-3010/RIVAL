"""Cartas de hazaña (Sprint 31, lista aprobada por el dueño el 29/11/2026).

Treinta cartas: 12 de ataque (delanteros y mediocampistas), 12 de defensa (defensas y arqueros) y 6
para todos. Cada una se gana una vez y para siempre, y su ventaja (+1 o +2) se suma a los seis
atributos del jugador. Entre todas suman como máximo +10. Las reglas de las rachas están en `feat_rules`.
"""

from collections.abc import Callable
from dataclasses import dataclass

from app.domain.feat_rules import (MatchRecord, Progress, add, all_stars_at_least, count, flag, stars_at_least,
                                   streak, total, window)

MAX_BONUS = 10
ATTACK, DEFENSE = frozenset({"FWD", "MID"}), frozenset({"DEF", "GK"})
EVERYONE = ATTACK | DEFENSE


@dataclass(frozen=True)
class Competitions:
    """Hazañas que dependen de una copa, una liga o del equipo, calculadas en el servicio."""

    cup_scorer: bool = False  # marcó en todos los partidos de una copa que su equipo ganó
    cup_guardian: bool = False  # ganó una copa recibiendo 2 goles o menos, jugándola entera
    season_defense: bool = False  # equipo menos goleado de una liga cerrada, jugando el 80 %
    double_champion: bool = False  # liga y copa en la misma temporada
    ironman: Progress = Progress(0, 20, False)  # partidos seguidos de su equipo sin faltar


Rule = Callable[[list[MatchRecord], Competitions], Progress]


@dataclass(frozen=True)
class FeatCard:
    code: str
    kinds: frozenset[str]  # posiciones que pueden ganarla
    bonus: int
    goal: str  # el objetivo, para mostrarlo
    rule: Rule


def _unbeaten_tight(records: list[MatchRecord], _c: Competitions) -> Progress:
    run = streak(records, lambda m: m.result != "L", 10)
    tight = window(records, 10, lambda ch: int(all(m.result != "L" for m in ch)
                                               and sum(m.conceded for m in ch) <= 4), 1)
    return Progress(run.current, 10, tight.reached)


def _scoring_defender(records: list[MatchRecord], _c: Competitions) -> Progress:
    def metric(chunk: list[MatchRecord]) -> int:
        return min(sum(m.goals for m in chunk), 3) + min(sum(1 for m in chunk if m.conceded == 0), 3)
    return window(records, 10, metric, 6)


def _kinds(chunk: list[MatchRecord]) -> int:
    return len({k for m in chunk for k, n in m.kinds.items() if n > 0})


def _card(code: str, kinds: frozenset[str], bonus: int, goal: str, rule: Rule) -> FeatCard:
    return FeatCard(code, kinds, bonus, goal, rule)


def _m(rule: Callable[[list[MatchRecord]], Progress]) -> Rule:
    return lambda records, _c: rule(records)


CARDS: list[FeatCard] = [
    _card("MANIATICO", ATTACK, 1, "5 goles en 5 partidos seguidos",
          _m(lambda r: window(r, 5, add(lambda m: m.goals), 5))),
    _card("PEAK", ATTACK, 2, "Entre 1 y 3 goles en 15 partidos seguidos",
          _m(lambda r: streak(r, lambda m: 1 <= m.goals <= 3, 15))),
    _card("RACHA_FUEGO", ATTACK, 1, "Marcar en 7 partidos seguidos",
          _m(lambda r: streak(r, lambda m: m.goals >= 1, 7))),
    _card("DOBLETE_SERIE", ATTACK, 1, "2 goles o más en 4 partidos seguidos",
          _m(lambda r: streak(r, lambda m: m.goals >= 2, 4))),
    _card("CAZADOR", ATTACK, 2, "15 goles en 8 partidos seguidos",
          _m(lambda r: window(r, 8, add(lambda m: m.goals), 15))),
    _card("TRES_DE_TRES", ATTACK, 2, "3 tripletes en 10 partidos seguidos",
          _m(lambda r: window(r, 10, count(lambda m: m.goals >= 3), 3))),
    _card("REPERTORIO", ATTACK, 1, "Goles de 4 tipos distintos en 10 partidos seguidos",
          _m(lambda r: window(r, 10, _kinds, 4))),
    _card("CABEZA_ORO", ATTACK, 1, "5 goles de cabeza en 10 partidos seguidos",
          _m(lambda r: window(r, 10, add(lambda m: m.kinds.get("CABEZA", 0)), 5))),
    _card("PIERNA_MAESTRA", ATTACK, 1, "3 goles de tiro libre en 15 partidos seguidos",
          _m(lambda r: window(r, 15, add(lambda m: m.kinds.get("TIRO_LIBRE", 0)), 3))),
    _card("DECISIVO", ATTACK, 2, "Marcar y ganar en 8 partidos seguidos",
          _m(lambda r: streak(r, lambda m: m.goals >= 1 and m.result == "W", 8))),
    _card("CEREBRO", frozenset({"MID"}), 1, "4★ en PAS y CTL en 10 partidos seguidos",
          _m(lambda r: streak(r, stars_at_least(("PAS", "CTL"), 4), 10))),
    _card("GOLEADOR_COPA", ATTACK, 2, "Marcar en todos los partidos de una copa ganada",
          lambda _r, c: flag(c.cup_scorer)),
    _card("MURALLA", DEFENSE, 1, "Portería a 0 en 5 partidos seguidos",
          _m(lambda r: streak(r, lambda m: m.conceded == 0, 5))),
    _card("CERROJO", DEFENSE, 2, "Portería a 0 en 8 de 10 partidos seguidos",
          _m(lambda r: window(r, 10, count(lambda m: m.conceded == 0), 8))),
    _card("INQUEBRANTABLE", DEFENSE, 2, "1 gol recibido o menos en 15 partidos seguidos",
          _m(lambda r: streak(r, lambda m: m.conceded <= 1, 15))),
    _card("CANDADO", DEFENSE, 2, "10 partidos sin perder recibiendo 4 goles o menos", _unbeaten_tight),
    _card("MINIMO_JUSTO", DEFENSE, 1, "Ganar 3 partidos 1-0 en 10 seguidos",
          _m(lambda r: window(r, 10, count(lambda m: m.result == "W" and m.scored == 1 and m.conceded == 0), 3))),
    _card("ULTIMO_HOMBRE", frozenset({"DEF"}), 1, "4★ en TKL y STR en 10 partidos seguidos",
          _m(lambda r: streak(r, stars_at_least(("TKL", "STR"), 4), 10))),
    _card("MANOS_HIERRO", frozenset({"GK"}), 1, "4★ en SAV y 1V1 en 10 partidos seguidos",
          _m(lambda r: streak(r, stars_at_least(("SAV", "1V1"), 4), 10))),
    _card("DEFENSA_GOLEADOR", frozenset({"DEF"}), 1, "3 goles y 3 porterías a 0 en 10 partidos seguidos",
          _scoring_defender),
    _card("ARQUERO_GOLEADOR", frozenset({"GK"}), 1, "2 goles en victorias en 10 partidos seguidos",
          _m(lambda r: window(r, 10, add(lambda m: m.goals if m.result == "W" else 0), 2))),
    _card("VALLA_CENTENARIA", DEFENSE, 2, "25 porterías a 0",
          _m(lambda r: total(r, lambda m: m.conceded == 0, 25))),
    _card("GUARDIAN_COPA", DEFENSE, 2, "Ganar una copa recibiendo 2 goles o menos",
          lambda _r, c: flag(c.cup_guardian)),
    _card("DEFENSA_TEMPORADA", DEFENSE, 2, "Equipo menos goleado de la liga",
          lambda _r, c: flag(c.season_defense)),
    _card("HIERRO", EVERYONE, 1, "20 partidos seguidos de tu equipo sin faltar", lambda _r, c: c.ironman),
    _card("INVICTO", EVERYONE, 2, "15 partidos seguidos sin perder",
          _m(lambda r: streak(r, lambda m: m.result != "L", 15))),
    _card("GANADOR_SERIAL", EVERYONE, 2, "10 victorias seguidas",
          _m(lambda r: streak(r, lambda m: m.result == "W", 10))),
    _card("PUNTUAL", EVERYONE, 1, "Check-in en la cancha en 15 partidos seguidos",
          _m(lambda r: streak(r, lambda m: m.checked_in, 15))),
    _card("FIGURA", EVERYONE, 2, "4,5★ de promedio en 8 partidos seguidos",
          _m(lambda r: streak(r, all_stars_at_least(4.5), 8))),
    _card("CAMPEON_TOTAL", EVERYONE, 2, "Ganar liga y copa en la misma temporada",
          lambda _r, c: flag(c.double_champion)),
]
BY_CODE = {c.code: c for c in CARDS}


def for_kind(position_kind: str) -> list[FeatCard]:
    return [c for c in CARDS if position_kind in c.kinds]


def bonus(codes: set[str]) -> int:
    """La ventaja total de las cartas ganadas, con el tope de +10."""
    return min(sum(BY_CODE[c].bonus for c in codes if c in BY_CODE), MAX_BONUS)
