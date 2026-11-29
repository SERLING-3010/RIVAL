"""Datos de la ficha (Sprint 32, decisión del dueño 29/11/2026): se piden al empezar, para crear la lámina.

- Jugador: posición de una lista (Arquero, Defensa, Mediocampista o Delantero), pie hábil y un apodo
  opcional que se muestra en la carta.
- DT: formación preferida (la que se dibuja en su carta) y estilo de juego.
Quien tiene los dos roles completa las dos partes. Sin esto la app pide completarlos antes de seguir.
"""

import re

from app.domain.errors import DomainError
from app.domain.roles import UserRole

POSITIONS = {"ARQ": "Arquero", "DEF": "Defensa", "MED": "Mediocampista", "DEL": "Delantero"}
FEET = ("RIGHT", "LEFT", "BOTH")
STYLES = ("ATTACKING", "BALANCED", "DEFENSIVE", "COUNTER", "POSSESSION")
NAME_CHOICES = ("FULL", "NICKNAME")  # Sprint 35: nombre completo o apodo en la carta
_FORMATION = re.compile(r"^[1-9](-[1-9]){1,4}$")
_NICKNAME = re.compile(r"^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]{1,15}$")
MIN_OUTFIELD, MAX_OUTFIELD = 4, 10  # fútbol 5 a fútbol 11, sin contar al arquero


def position_label(code: str) -> str:
    if code not in POSITIONS:
        raise DomainError("INVALID_POSITION", "Elige tu posición: arquero, defensa, mediocampista o delantero.")
    return POSITIONS[code]


def check_foot(foot: str) -> str:
    if foot not in FEET:
        raise DomainError("INVALID_FOOT", "Elige tu pie hábil: derecho, izquierdo o ambos.")
    return foot


def clean_nickname(nickname: str | None) -> str | None:
    text = (nickname or "").strip()
    if not text:
        return None
    if not _NICKNAME.match(text):
        raise DomainError("INVALID_NICKNAME", "El apodo tiene de 2 a 16 letras; se permiten espacios, puntos y guiones.")
    return text


def check_formation(formation: str) -> str:
    clean = formation.strip()
    total = sum(int(n) for n in clean.split("-")) if _FORMATION.match(clean) else 0
    if not MIN_OUTFIELD <= total <= MAX_OUTFIELD:
        raise DomainError("INVALID_FORMATION", "Elige una formación válida, por ejemplo 2-3-1 o 4-4-2.")
    return clean


def check_style(style: str) -> str:
    if style not in STYLES:
        raise DomainError("INVALID_STYLE", "Elige un estilo de juego de la lista.")
    return style


def needs_card_profile(roles: set[str], position: str | None, foot: str | None, formation: str | None) -> bool:
    player = UserRole.PLAYER.value in roles and (position not in POSITIONS.values() or foot is None)
    coach = UserRole.COACH.value in roles and formation is None
    return player or coach


def check_name_choice(choice: str, nickname: str | None) -> str:
    if choice not in NAME_CHOICES:
        raise DomainError("INVALID_NAME_CHOICE", "Elige si tu carta muestra tu nombre completo o tu apodo.")
    if choice == "NICKNAME" and not nickname:
        raise DomainError("NICKNAME_REQUIRED", "Escribe tu apodo para mostrarlo en la carta.")
    return choice


def card_name(display_name: str, nickname: str | None, choice: str | None) -> str:
    """El nombre que se ve en la carta (Sprint 35)."""
    return nickname if choice == "NICKNAME" and nickname else display_name
