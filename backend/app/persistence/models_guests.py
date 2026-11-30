"""Refuerzos (Sprint 32): un agente libre juega un partido con un equipo sin unirse a él."""

from datetime import datetime

from sqlalchemy import ForeignKey, Index, String, text
from sqlalchemy.orm import Mapped, mapped_column

from app.persistence.database import Base, UtcDateTime

_OPEN_GUEST = text("status IN ('INVITED', 'ACTIVE')")


class MatchGuest(Base):
    """Invitación de un equipo a un agente libre para un partido. Solo vale si el jugador la acepta."""

    __tablename__ = "match_guest"
    __table_args__ = (
        Index("uq_match_guest_open", "contract_id", "user_id", unique=True,
              sqlite_where=_OPEN_GUEST, postgresql_where=_OPEN_GUEST),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    contract_id: Mapped[int] = mapped_column(ForeignKey("match_contract.id"), index=True)
    team_id: Mapped[int] = mapped_column(ForeignKey("team.id"), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"), index=True)
    status: Mapped[str] = mapped_column(String(12), index=True)  # INVITED, ACTIVE, DECLINED, CANCELLED
    invited_by: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    invited_at: Mapped[datetime] = mapped_column(UtcDateTime)
    decided_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)


class MatchCoachGuest(Base):
    """DT invitado (Sprint 37): un equipo trae a un DT libre para un partido. Solo vale si el DT acepta.
    Un equipo tiene a lo sumo un DT invitado abierto por partido."""

    __tablename__ = "match_coach_guest"
    __table_args__ = (
        Index("uq_match_coach_guest_open", "contract_id", "team_id", unique=True,
              sqlite_where=_OPEN_GUEST, postgresql_where=_OPEN_GUEST),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    contract_id: Mapped[int] = mapped_column(ForeignKey("match_contract.id"), index=True)
    team_id: Mapped[int] = mapped_column(ForeignKey("team.id"), index=True)
    coach_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"), index=True)
    status: Mapped[str] = mapped_column(String(12), index=True)  # INVITED, ACTIVE, DECLINED, CANCELLED
    invited_by: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    invited_at: Mapped[datetime] = mapped_column(UtcDateTime)
    decided_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
