"""Nivel de los dos equipos antes y después de cada partido confirmado (láminas de leyenda)."""

from datetime import datetime

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.persistence.database import Base, UtcDateTime


class MatchRating(Base):
    """Una fila por partido: el nivel Glicko de local y visitante antes y después de liquidarlo."""

    __tablename__ = "match_rating"

    contract_id: Mapped[int] = mapped_column(ForeignKey("match_contract.id"), primary_key=True)
    host_before: Mapped[float]
    guest_before: Mapped[float]
    host_after: Mapped[float]
    guest_after: Mapped[float]
    rated_at: Mapped[datetime] = mapped_column(UtcDateTime)
