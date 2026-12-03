"""Pendientes del partido en vivo (Sprint 39): avisa a los dos equipos que su partido empezó."""

from sqlalchemy import or_, select

from app.persistence.models_contracts import MatchContract
from app.persistence.models_live import MatchLive
from app.persistence.models_teams import Team
from app.services.context import ServiceContext
from app.services.live_service import get_live

Row = tuple[str, str, str, str, int | None, object]


def live_ended(ctx: ServiceContext, contract_id: int) -> bool:
    live = get_live(ctx, contract_id)
    return live is not None and live.ended_at is not None


def running(ctx: ServiceContext, member_teams: list[Team]) -> list[Row]:
    ids = [t.id for t in member_teams]
    rows: list[Row] = []
    for contract in ctx.db.scalars(select(MatchContract).join(MatchLive, MatchLive.contract_id == MatchContract.id).where(
            or_(MatchContract.host_team_id.in_(ids), MatchContract.guest_team_id.in_(ids)))):
        live = get_live(ctx, contract.id)  # aplica el cierre automático a las 4 h
        if live is None or live.ended_at is not None:
            continue
        host, guest = ctx.db.get(Team, contract.host_team_id), ctx.db.get(Team, contract.guest_team_id)
        names = f"{host.name if host else ''} vs {guest.name if guest else ''}"
        rows.append(("LIVE_MATCH", f"En vivo: {names}", "El partido empezó: síguelo en vivo.", "contract",
                     contract.id, live.first_half_start))
    return rows
