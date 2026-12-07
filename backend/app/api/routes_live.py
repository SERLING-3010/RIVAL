"""Rutas del partido en vivo con planillero (Sprint 39). Cada acción devuelve el estado completo."""

from dataclasses import asdict

from fastapi import APIRouter
from pydantic import AwareDatetime, BaseModel

from app.api.dependencies import CtxDep, UserDep
from app.api.schemas_live import LiveGoalIn, LiveOut, LiveStartIn, live_out
from app.api.schemas_teams import TeamSummaryOut
from app.domain.live_rules import LiveMode
from app.persistence.models_identity import UserAccount
from app.persistence.models_live import MatchLive
from app.services import live_goal_service, live_queries, live_service, next_match
from app.services.context import ServiceContext

router = APIRouter(prefix="/api/v1")


def _state(ctx: ServiceContext, user: UserAccount, contract_id: int) -> LiveOut:
    view = live_queries.view(ctx, user, contract_id)
    assert view is not None
    return live_out(view)


@router.get("/contracts/{contract_id}/live")
def get_live(contract_id: int, ctx: CtxDep, user: UserDep) -> LiveOut | None:
    view = live_queries.view(ctx, user, contract_id)
    return live_out(view) if view is not None else None


@router.post("/contracts/{contract_id}/live/start")
def start(contract_id: int, body: LiveStartIn, ctx: CtxDep, user: UserDep) -> LiveOut:
    live_service.start(ctx, user, contract_id, LiveMode(body.mode) if body.mode else None)
    return _state(ctx, user, contract_id)


@router.post("/contracts/{contract_id}/live/half-time")
def half_time(contract_id: int, ctx: CtxDep, user: UserDep) -> LiveOut:
    live_service.half_time(ctx, user, contract_id)
    return _state(ctx, user, contract_id)


@router.post("/contracts/{contract_id}/live/second-half")
def second_half(contract_id: int, ctx: CtxDep, user: UserDep) -> LiveOut:
    live_service.second_half(ctx, user, contract_id)
    return _state(ctx, user, contract_id)


@router.post("/contracts/{contract_id}/live/end")
def end(contract_id: int, ctx: CtxDep, user: UserDep) -> LiveOut:
    live_service.end(ctx, user, contract_id)
    return _state(ctx, user, contract_id)


@router.post("/contracts/{contract_id}/live/goals")
def add_goal(contract_id: int, body: LiveGoalIn, ctx: CtxDep, user: UserDep) -> LiveOut:
    live_goal_service.add(ctx, user, contract_id, body.team_id, body.scorer_id, body.kind, body.client_ref)
    return _state(ctx, user, contract_id)


@router.post("/live-goals/{goal_id}/remove")
def remove_goal(goal_id: int, ctx: CtxDep, user: UserDep) -> LiveOut:
    goal = live_goal_service.remove(ctx, user, goal_id)
    live = ctx.db.get(MatchLive, goal.live_id)
    assert live is not None
    return _state(ctx, user, live.contract_id)


class NextMatchOut(BaseModel):
    contract_id: int
    host: TeamSummaryOut
    guest: TeamSummaryOut
    my_team_id: int
    kickoff_at: AwareDatetime
    place_note: str | None
    live_phase: str | None


@router.get("/me/next-match")
def my_next_match(ctx: CtxDep, user: UserDep) -> NextMatchOut | None:
    """Sprint 40: el próximo partido de mis equipos para la tarjeta de Inicio."""
    view = next_match.for_user(ctx, user)
    return NextMatchOut.model_validate(asdict(view)) if view is not None else None
