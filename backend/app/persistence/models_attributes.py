"""Atributos del jugador (Sprint 30): sorteo de calificaciones y punto de partida de cada jugador."""

from datetime import datetime

from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.persistence.database import Base, UtcDateTime


class AttributeRating(Base):
    """A quién le tocó calificar cada jugador en un partido y, cuando lo hace, sus seis estrellas.

    Las estrellas van en el orden de los atributos de la posición del calificado (s1 … s6). La nota es
    privada: la auditoría guarda que se calificó, no cuánto.
    """

    __tablename__ = "attribute_rating"
    __table_args__ = (UniqueConstraint("contract_id", "rater_id", name="uq_attribute_rating_rater"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    contract_id: Mapped[int] = mapped_column(ForeignKey("match_contract.id"), index=True)
    team_id: Mapped[int] = mapped_column(ForeignKey("team.id"))
    rater_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    rated_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"), index=True)
    assigned_at: Mapped[datetime] = mapped_column(UtcDateTime)
    rated_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
    s1: Mapped[int | None] = mapped_column(nullable=True)
    s2: Mapped[int | None] = mapped_column(nullable=True)
    s3: Mapped[int | None] = mapped_column(nullable=True)
    s4: Mapped[int | None] = mapped_column(nullable=True)
    s5: Mapped[int | None] = mapped_column(nullable=True)
    s6: Mapped[int | None] = mapped_column(nullable=True)

    def stars(self) -> list[int] | None:
        values = [self.s1, self.s2, self.s3, self.s4, self.s5, self.s6]
        return [v for v in values if v is not None] if self.rated_at is not None else None


class AttributeBaseline(Base):
    """Quien ya jugaba antes del Sprint 30 arranca en la media que tenía; los partidos desde `since` se suman."""

    __tablename__ = "attribute_baseline"

    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"), primary_key=True)
    since: Mapped[datetime] = mapped_column(UtcDateTime)
