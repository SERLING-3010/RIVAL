"""Ruta de las cartas 99: apertura (media 90 una vez) y avance de las 20 cartas."""

from dataclasses import asdict
from datetime import datetime
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.api.dependencies import CtxDep, UserDep
from app.domain.elite99_rules import ELITE99_MIN_MEDIA
from app.domain.errors import NotFoundError
from app.persistence.models_identity import UserAccount
from app.services import card_media, elite99_service, elite99_unlock

router = APIRouter(prefix="/api/v1")


class Card99GoalOut(BaseModel):
    title: str
    current: int
    target: int
    done: bool


class Card99Out(BaseModel):
    code: str
    title: str
    position: Literal["GK", "DEF", "MID", "FWD"]
    eligible: bool
    earned_at: datetime | None
    goals: list[Card99GoalOut]


class Cards99PageOut(BaseModel):
    unlocked_at: datetime | None
    min_media: int
    cards: list[Card99Out]


@router.get("/users/{user_id}/cartas99")
def cards99(user_id: int, ctx: CtxDep, _user: UserDep) -> Cards99PageOut:
    player = ctx.db.get(UserAccount, user_id)
    if player is None:
        raise NotFoundError("PLAYER_NOT_FOUND", "Ese jugador no existe.")
    media = card_media.feats_and_sheet(ctx, user_id, player.position)[1].media  # la misma media que la ficha
    unlocked = elite99_unlock.unlock(ctx, user_id, media)  # abre una sola vez; si la media baja, sigue abierta
    page = elite99_service.refresh(ctx, user_id, player.position, unlocked)
    return Cards99PageOut.model_validate({**asdict(page), "min_media": ELITE99_MIN_MEDIA})
