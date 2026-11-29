"""Carta del DT (Sprint 33, aprobada por el dueño el 29/11/2026).

Seis atributos con siglas propias en inglés, medidos con hechos de los partidos que dirige:
WIN ganar, ATK ataque (goles a favor), DEF defensa (goles en contra), DEV desarrollo (cómo califican a
sus jugadores en ese partido), LEA liderazgo (un jugador sorteado califica al DT) y ORG organización
(convocatoria, planilla completa y check-ins). Suben y bajan por porcentaje como los del jugador
(Sprint 30): máximo un punto por partido, más lento con media 75 y 85, y calibración en los 5 primeros.
Los números son [SUPUESTO] ajustable con el piloto.
"""

from dataclasses import dataclass

from app.domain.attribute_rules import STAR_DELTA, Attribute
from app.domain.errors import DomainError

CODES = ("WIN", "ATK", "DEF", "DEV", "LEA", "ORG")
WEIGHTS = (25, 15, 15, 15, 20, 10)  # en el orden de CODES; suma 100


@dataclass(frozen=True)
class CoachMatch:
    result: str  # W, D o L
    scored: int
    conceded: int
    team_stars: float | None  # promedio de estrellas que recibieron sus jugadores en ese partido
    lea_stars: int | None  # la calificación que le dio el jugador sorteado
    called_up: bool  # mandó convocatoria
    full_lineup: bool  # la planilla tiene al menos los jugadores por lado
    checked_in: bool  # la mitad o más de la planilla hizo check-in


def _win(result: str) -> float:
    return {"W": 8.0, "D": 2.0, "L": -4.0}[result]


def _attack(scored: int) -> float:
    return -4.0 if scored == 0 else 0.0 if scored == 1 else 4.0 if scored == 2 else 8.0


def _defense(conceded: int) -> float:
    return 8.0 if conceded == 0 else 4.0 if conceded == 1 else 0.0 if conceded == 2 else -4.0


def _development(stars: float | None) -> float:
    if stars is None:
        return 0.0
    return 8.0 if stars >= 4 else 4.0 if stars >= 3.5 else 0.0 if stars >= 2.5 else -4.0


def _organization(m: CoachMatch) -> float:
    return (-4.0, 0.0, 4.0, 8.0)[int(m.called_up) + int(m.full_lineup) + int(m.checked_in)]


def match_deltas(m: CoachMatch) -> list[float]:
    """Delta de la barra de cada atributo del DT en un partido, en el orden de CODES."""
    lea = STAR_DELTA[m.lea_stars] if m.lea_stars else 0.0
    return [_win(m.result), _attack(m.scored), _defense(m.conceded), _development(m.team_stars), lea,
            _organization(m)]


def media(attrs: list[Attribute]) -> int:
    return int(sum(w * a.value for w, a in zip(WEIGHTS, attrs, strict=True)) / 100 + 0.5)


def check_stars(stars: int) -> None:
    if stars not in STAR_DELTA:
        raise DomainError("INVALID_COACH_RATING", "Califica a tu DT de 1 a 5 estrellas.")
