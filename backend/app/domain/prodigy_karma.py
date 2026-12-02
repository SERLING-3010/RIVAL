"""Karma del jugador para las cartas Prodigio: Héroe contra Villano.

Dominio puro. Se mide sobre los últimos 30 partidos confirmados; cada partido suma puntos a un lado y las
sanciones de la ventana restan al Héroe. Gana el lado con más puntos; con empate o sin partidos, Héroe.
"""

from dataclasses import dataclass

WINDOW = 30
HERO_STARS = 4.0
BIG_WIN = 4
SANCTION_PENALTY = 5
HERO = "HEROE"
VILLAIN = "VILLANO"


@dataclass(frozen=True)
class KarmaMatch:
    checked_in: bool
    stars_avg: float | None
    as_guest: bool  # refuerzo o préstamo
    attended_callup: bool  # convocatoria aceptada a la que fue
    margin: int  # goles a favor menos goles en contra
    comeback: bool
    stoppage_goal: bool
    hat_trick: bool
    beat_again: bool  # ganó a un rival al que ya había vencido


@dataclass(frozen=True)
class Karma:
    hero: int
    villain: int
    side: str


def _hero_points(m: KarmaMatch) -> int:
    stars = m.stars_avg is not None and m.stars_avg >= HERO_STARS
    return sum((m.checked_in, stars, m.as_guest, m.attended_callup))


def _villain_points(m: KarmaMatch) -> int:
    return sum((m.margin >= BIG_WIN, m.comeback, m.stoppage_goal, m.hat_trick, m.beat_again))


def karma(matches: list[KarmaMatch], sanctions: int) -> Karma:
    """Karma de los últimos 30 partidos (`matches` en orden cronológico) y las sanciones de esa ventana."""
    window = matches[-WINDOW:]
    hero = sum(_hero_points(m) for m in window) - SANCTION_PENALTY * sanctions
    villain = sum(_villain_points(m) for m in window)
    return Karma(hero=hero, villain=villain, side=VILLAIN if villain > hero else HERO)
