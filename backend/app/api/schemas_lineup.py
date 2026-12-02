"""Planilla del partido: cuerpo de la petición (Sprint 7, cartas de 99)."""

from pydantic import Field

from app.api.schemas_auth import StrictModel


class LineupEntry(StrictModel):
    user_id: int
    goals: int = Field(ge=0, le=999)
    kinds: list[str] = Field(default_factory=list, max_length=999)  # tipos de gol (Sprint 23)
    assists: int = Field(0, ge=0, le=999)
    saves: int = Field(0, ge=0, le=60)
    penalties_saved: int = Field(0, ge=0, le=10)
    goalkeeper: bool = False


class LineupBody(StrictModel):
    players: list[LineupEntry] = Field(min_length=1, max_length=40)
