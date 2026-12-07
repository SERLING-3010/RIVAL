"""Quién ve y quién maneja el partido en vivo (Sprint 39).

Lo ven los miembros de los dos equipos y el árbitro aceptado; para cualquier otro el partido no existe (404).
Lo maneja un solo planillero por partido (decisión del dueño, 30/11/2026): el árbitro si hay uno aceptado; si no,
el DT o capitán de cualquiera de los dos equipos que lo inicie primero. Si su teléfono falla, puede seguir el otro
staff del día de su mismo equipo. El planillero anota y anula los goles de los dos equipos.
"""

from datetime import datetime

from sqlalchemy import select

from app.domain.errors import ConflictError, NotFoundError, PermissionDeniedError
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_league_matches import RefereeAssignment
from app.persistence.models_live import MatchLive
from app.services.context import ServiceContext
from app.services.contract_queries import get_version, side_teams, terms_of
from app.services.matchday_staff import staff_side

NOT_CONTROLLER = "Solo el planillero puede manejar el partido en vivo."


def referee_id(ctx: ServiceContext, contract_id: int) -> int | None:
    return ctx.db.scalar(select(RefereeAssignment.referee_id).where(
        RefereeAssignment.contract_id == contract_id, RefereeAssignment.status == "ACCEPTED"))


def live_teams(ctx: ServiceContext, contract: MatchContract, actor: UserAccount) -> tuple[str | None, bool]:
    """(lado del actor o None, si es el árbitro aceptado). 404 si no es ninguna de las dos cosas."""
    for side, team in side_teams(ctx, contract).items():
        if any(m.user_id == actor.id for m in team.memberships):
            return side, False
    if referee_id(ctx, contract.id) == actor.id:
        return None, True
    raise NotFoundError("CONTRACT_NOT_FOUND", "El contrato no existe.")


def kickoff_of(ctx: ServiceContext, contract: MatchContract) -> datetime:
    return terms_of(get_version(ctx, contract.signed_version_id)).kickoff_at


def staff_team(ctx: ServiceContext, contract: MatchContract, actor: UserAccount) -> tuple[str, int] | None:
    """(lado, id del equipo) si el actor es staff del día de un equipo del partido."""
    try:
        side, team = staff_side(ctx, contract, actor)
    except (PermissionDeniedError, ConflictError, NotFoundError):
        return None
    return side, team.id


def controller_side(ctx: ServiceContext, contract: MatchContract, actor: UserAccount, now: datetime,
                    live: MatchLive | None = None) -> str:
    referee = referee_id(ctx, contract.id)
    if referee is not None:
        if actor.id == referee:
            return "REFEREE"
        raise PermissionDeniedError("LIVE_NOT_CONTROLLER", NOT_CONTROLLER)
    staff = staff_team(ctx, contract, actor)
    if staff is None:
        raise PermissionDeniedError("LIVE_NOT_CONTROLLER", NOT_CONTROLLER)
    side, _team_id = staff
    if live is None:
        return side  # aún no empieza: lo inicia el staff de cualquiera de los dos equipos
    starter_team = side_teams(ctx, contract)[side]
    if any(m.user_id == live.started_by for m in starter_team.memberships):
        return side  # el planillero o el otro staff de su mismo equipo
    raise PermissionDeniedError("LIVE_NOT_CONTROLLER", NOT_CONTROLLER)
