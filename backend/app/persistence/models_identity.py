"""Tablas de identidad: cuentas, roles, deportes y sesiones."""

from datetime import date, datetime

from sqlalchemy import Date, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.persistence.database import Base, UtcDateTime


class UserAccount(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    display_name: Mapped[str] = mapped_column(String(60))
    birth_date: Mapped[date] = mapped_column(Date)
    city: Mapped[str] = mapped_column(String(60))
    city_key: Mapped[str] = mapped_column(String(60), index=True)
    neighborhood: Mapped[str] = mapped_column(String(60))
    neighborhood_key: Mapped[str] = mapped_column(String(60))
    position: Mapped[str | None] = mapped_column(String(40), nullable=True)
    created_at: Mapped[datetime] = mapped_column(UtcDateTime)
    # Sprint 27: versión de Términos y Privacidad aceptada y cuándo; fecha de eliminación (anonimizada).
    terms_version: Mapped[str | None] = mapped_column(String(20), nullable=True)
    terms_accepted_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
    deleted_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)
    # Sprint 32: datos de la ficha. Jugador: pie hábil y apodo para la carta. DT: formación y estilo.
    preferred_foot: Mapped[str | None] = mapped_column(String(10), nullable=True)
    card_nickname: Mapped[str | None] = mapped_column(String(20), nullable=True)
    coach_formation: Mapped[str | None] = mapped_column(String(12), nullable=True)
    coach_style: Mapped[str | None] = mapped_column(String(15), nullable=True)
    # Sprint 35: qué nombre va en la carta: FULL (nombre completo) o NICKNAME (apodo).
    card_name_choice: Mapped[str] = mapped_column(String(10), default="FULL", server_default="FULL")
    # Sprint 36: la carta que muestra: TIER:ORO, FEAT:PEAK o EVENT:12. Sin dato, su mejor carta.
    showcase: Mapped[str | None] = mapped_column(String(40), nullable=True)
    # Cartas 99: la primera vez que su carta llegó a media 90. Se guarda una vez y no se recalcula.
    elite99_unlocked_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)

    roles: Mapped[list["UserRoleRow"]] = relationship(
        back_populates="user", cascade="all, delete-orphan", lazy="selectin"
    )
    sports: Mapped[list["UserSport"]] = relationship(
        back_populates="user", cascade="all, delete-orphan", lazy="selectin"
    )


class UserRoleRow(Base):
    __tablename__ = "user_role"
    __table_args__ = (UniqueConstraint("user_id", "role"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id", ondelete="CASCADE"))
    role: Mapped[str] = mapped_column(String(20))
    created_at: Mapped[datetime] = mapped_column(UtcDateTime)

    user: Mapped[UserAccount] = relationship(back_populates="roles")


class UserSport(Base):
    __tablename__ = "user_sport"
    __table_args__ = (UniqueConstraint("user_id", "sport_code"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id", ondelete="CASCADE"))
    sport_code: Mapped[str] = mapped_column(String(30))

    user: Mapped[UserAccount] = relationship(back_populates="sports")


class AuthSession(Base):
    """Sesión emitida por el servidor. Se guarda el hash del token, nunca el token."""

    __tablename__ = "auth_session"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id", ondelete="CASCADE"))
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(UtcDateTime)
    last_seen_at: Mapped[datetime] = mapped_column(UtcDateTime)
    expires_at: Mapped[datetime] = mapped_column(UtcDateTime)
