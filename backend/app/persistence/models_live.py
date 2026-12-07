"""Partido en vivo con planillero (Sprint 39): horas reales de cada tiempo y goles con su minuto."""

from datetime import datetime

from sqlalchemy import ForeignKey, Index, String
from sqlalchemy.orm import Mapped, mapped_column

from app.persistence.database import Base, UtcDateTime


class MatchLive(Base):
    """Un partido tiene a lo sumo un registro en vivo (índice único): dos «Iniciar» dejan uno solo."""

    __tablename__ = "match_live"

    id: Mapped[int] = mapped_column(primary_key=True)
    contract_id: Mapped[int] = mapped_column(ForeignKey("match_contract.id"), unique=True)
    mode: Mapped[str] = mapped_column(String(12))  # HALVES_45, HALVES_25, FREE
    started_by: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    first_half_start: Mapped[datetime] = mapped_column(UtcDateTime)
    first_half_end: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
    second_half_start: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
    ended_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
    auto_ended: Mapped[bool] = mapped_column(default=False)


class MatchLiveGoal(Base):
    """Gol anotado en vivo. Quitarlo no lo borra: queda con `removed_at` para la auditoría."""

    __tablename__ = "match_live_goal"
    __table_args__ = (Index("uq_match_live_goal_ref", "live_id", "client_ref", unique=True),)

    id: Mapped[int] = mapped_column(primary_key=True)
    live_id: Mapped[int] = mapped_column(ForeignKey("match_live.id"), index=True)
    team_id: Mapped[int] = mapped_column(ForeignKey("team.id"))
    scorer_id: Mapped[int | None] = mapped_column(ForeignKey("user_account.id"), nullable=True)
    kind: Mapped[str | None] = mapped_column(String(30), nullable=True)
    client_ref: Mapped[str | None] = mapped_column(String(40), nullable=True)  # reintento: mismo gol
    period: Mapped[int]
    minute: Mapped[int]
    added: Mapped[int] = mapped_column(default=0)
    recorded_by: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    recorded_at: Mapped[datetime] = mapped_column(UtcDateTime)
    removed_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
    removed_by: Mapped[int | None] = mapped_column(ForeignKey("user_account.id"), nullable=True)
