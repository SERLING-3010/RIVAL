"""Rutas de las cartas Prodigio: karma actual y avance de los 15 desafíos de cada carta."""

from dataclasses import asdict
from datetime import datetime
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.api.dependencies import CtxDep, UserDep
from app.domain.errors import NotFoundError
from app.persistence.models_identity import UserAccount
from app.services import attribute_service, legend_history, legend_service, prodigy_service

router = APIRouter(prefix="/api/v1")


class ProdigyGoalOut(BaseModel):
    title: str
    live: bool
    current: int
    target: int
    done: bool


class ProdigyOut(BaseModel):
    code: str
    title: str
    min_media: int
    earned_at: datetime | None
    goals: list[ProdigyGoalOut]
    earned_side: Literal["HEROE", "VILLANO"] | None = None  # karma con que se ganó


class KarmaOut(BaseModel):
    hero: int
    villain: int
    side: Literal["HEROE", "VILLANO"]


class ProdigyPageOut(BaseModel):
    karma: KarmaOut
    cards: list[ProdigyOut]


@router.get("/users/{user_id}/prodigios")
def prodigies(user_id: int, ctx: CtxDep, _user: UserDep) -> ProdigyPageOut:
    player = ctx.db.get(UserAccount, user_id)
    if player is None:
        raise NotFoundError("PLAYER_NOT_FOUND", "Ese jugador no existe.")
    media = attribute_service.sheet(ctx, user_id, player.position).media
    base = None
    if media >= legend_service.LEGEND_MIN_MEDIA:  # como en la carta: primero las láminas, que cuentan en los desafíos
        base = legend_history.context(ctx, user_id)
        legend_service.refresh(ctx, user_id, media, player.position, base)
    return ProdigyPageOut.model_validate(asdict(prodigy_service.refresh(ctx, user_id, media, base)))
