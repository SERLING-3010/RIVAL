"""Carta del DT (Sprint 33): quién dirigió cada partido y la calificación que le dio un jugador sorteado."""

from datetime import datetime

from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.persistence.database import Base, UtcDateTime


class MatchCoach(Base):
    """El DT del equipo en ese partido. Se guarda con la planilla y no cambia si después cambia el DT."""

    __tablename__ = "match_coach"
    __table_args__ = (UniqueConstraint("contract_id", "team_id", name="uq_match_coach"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    contract_id: Mapped[int] = mapped_column(ForeignKey("match_contract.id"), index=True)
    team_id: Mapped[int] = mapped_column(ForeignKey("team.id"))
    coach_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"), index=True)
    recorded_at: Mapped[datetime] = mapped_column(UtcDateTime)


class CoachRating(Base):
    """Un jugador de la planilla, sorteado, califica el liderazgo del DT de 1 a 5. La nota es privada."""

    __tablename__ = "coach_rating"
    __table_args__ = (UniqueConstraint("contract_id", "team_id", name="uq_coach_rating"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    contract_id: Mapped[int] = mapped_column(ForeignKey("match_contract.id"), index=True)
    team_id: Mapped[int] = mapped_column(ForeignKey("team.id"))
    coach_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"), index=True)
    rater_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    assigned_at: Mapped[datetime] = mapped_column(UtcDateTime)
    stars: Mapped[int | None] = mapped_column(nullable=True)
    rated_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
