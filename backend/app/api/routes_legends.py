"""Rutas de las láminas de leyenda (Sprint 42): avance de los 10 objetivos de cada una."""

from dataclasses import asdict
from datetime import datetime

from fastapi import APIRouter
from pydantic import BaseModel

from app.api.dependencies import CtxDep, UserDep
from app.domain.errors import NotFoundError
from app.persistence.models_identity import UserAccount
from app.services import attribute_service, legend_service

router = APIRouter(prefix="/api/v1")


class LegendGoalOut(BaseModel):
    title: str
    live: bool
    current: int
    target: int
    done: bool


class LegendOut(BaseModel):
    code: str
    title: str
    earned_at: datetime | None
    goals: list[LegendGoalOut]
    eligible: bool


@router.get("/users/{user_id}/leyendas")
def legends(user_id: int, ctx: CtxDep, _user: UserDep) -> list[LegendOut]:
    player = ctx.db.get(UserAccount, user_id)
    if player is None:
        raise NotFoundError("PLAYER_NOT_FOUND", "Ese jugador no existe.")
    media = attribute_service.sheet(ctx, user_id, player.position).media
    return [LegendOut.model_validate(asdict(v)) for v in legend_service.refresh(ctx, user_id, media, player.position)]
