"""Atributos del jugador (Sprint 30, decisión del dueño 29/11/2026).

- Seis atributos con siglas propias en inglés: el jugador de campo tiene SPD, FIN, PAS, CTL, TKL y STR, y el
  arquero SAV, CTH, 1V1, AIR, DST y COM.
- Cada atributo tiene un número (1–99) y una barra de progreso (0–100 %). Cada partido confirmado mueve la
  barra: victoria +4 %, empate +1 %, derrota −2 %, y la calificación del compañero sorteado suma de −16 % a
  +16 % por atributo (3 estrellas es un partido normal). Lo que se gana pesa menos cuanto más alta es la
  media del jugador: desde 75 la mitad y desde 85 un cuarto (decisión del dueño 29/11/2026).
- Al llenarse la barra sube un punto; al vaciarse baja uno. Con estos topes nunca se mueve más de un punto
  por partido.
- Los primeros 5 partidos son de calibración y cuentan ×3. Quien empieza arranca en 50.
- La media es un promedio ponderado de los atributos según la posición.
Los números son [SUPUESTO] ajustable con el piloto.
"""

import random
from dataclasses import dataclass

from app.domain.errors import DomainError

FIELD_CODES = ("SPD", "FIN", "PAS", "CTL", "TKL", "STR")
GK_CODES = ("SAV", "CTH", "1V1", "AIR", "DST", "COM")
START, MIN_VALUE, MAX_VALUE = 50, 1, 99
CALIBRATION_MATCHES, CALIBRATION_FACTOR = 5, 3
RESULT_DELTA = {"W": 4.0, "D": 1.0, "L": -2.0}
STAR_DELTA = {1: -16.0, 2: -8.0, 3: 0.0, 4: 8.0, 5: 16.0}

# Peso de cada atributo en la media, en el orden de los códigos (suma 100).
WEIGHTS = {
    "FWD": (20, 30, 15, 20, 5, 10),
    "MID": (15, 10, 30, 25, 10, 10),
    "DEF": (15, 5, 15, 5, 35, 25),
    "GK": (30, 15, 20, 15, 10, 10),
}
_KEYWORDS = (("GK", ("arq", "port", "gk", "goal")), ("DEF", ("def", "lat", "zag", "cent", "líb", "lib")),
             ("FWD", ("del", "punt", "extr", "ata", "fwd", "for", "str")), ("MID", ("med", "vol", "mid", "enl")))


@dataclass(frozen=True)
class Attribute:
    code: str
    value: int
    progress: float  # 0 ≤ progress < 100


def kind(position: str | None) -> str:
    """La posición es texto libre: se reconoce por palabras clave y, si no, cuenta como mediocampista."""
    text = (position or "").strip().lower()
    for name, words in _KEYWORDS:
        if any(text.startswith(w) or f" {w}" in text for w in words):
            return name
    return "MID"


def codes(position_kind: str) -> tuple[str, ...]:
    return GK_CODES if position_kind == "GK" else FIELD_CODES


def start(position_kind: str, value: int = START) -> list[Attribute]:
    return [Attribute(c, value, 0.0) for c in codes(position_kind)]


SLOW_FROM, SLOWER_FROM = 75, 85


def level_factor(card_media: int) -> float:
    """Con media alta cuesta más subir: desde 75 lo ganado vale la mitad y desde 85 un cuarto."""
    return 1.0 if card_media < SLOW_FROM else 0.5 if card_media < SLOWER_FROM else 0.25


def step(attr: Attribute, delta: float, calibrating: bool, card_media: int = START) -> Attribute:
    """Aplica el delta de un partido: escala lo ganado según la media y mueve como máximo un punto."""
    if delta > 0:
        delta *= level_factor(card_media)
    if calibrating:
        delta *= CALIBRATION_FACTOR
    value, progress = attr.value, attr.progress + delta
    if progress >= 100:
        value, progress = value + 1, progress - 100
    elif progress < 0:
        value, progress = value - 1, progress + 100
    if value > MAX_VALUE:
        value, progress = MAX_VALUE, 99.0
    if value < MIN_VALUE:
        value, progress = MIN_VALUE, 0.0
    return Attribute(attr.code, value, min(max(progress, 0.0), 99.99))


def match_deltas(result: str, stars: list[int] | None) -> list[float]:
    """Delta de la barra para cada uno de los seis atributos en un partido."""
    base = RESULT_DELTA[result]
    return [base + (STAR_DELTA[s] if stars else 0.0) for s in (stars or [3] * 6)]


def media(position_kind: str, attrs: list[Attribute]) -> int:
    weights = WEIGHTS[position_kind]
    total = sum(w * a.value for w, a in zip(weights, attrs, strict=True)) / 100
    return int(total + 0.5)


def validate_stars(stars: list[int]) -> None:
    if len(stars) != 6 or any(s not in STAR_DELTA for s in stars):
        raise DomainError("INVALID_ATTRIBUTE_RATING", "Califica los seis atributos de 1 a 5 estrellas.")


def assign(players: list[int], rng: random.Random) -> dict[int, int]:
    """Sorteo: cada jugador califica a otro y todos reciben una calificación (nadie a sí mismo)."""
    if len(players) < 2:
        return {}
    order = sorted(players)
    rng.shuffle(order)
    return {order[i]: order[(i + 1) % len(order)] for i in range(len(order))}
