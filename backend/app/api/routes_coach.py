"""Rutas de la carta del DT y de su calificación (Sprint 33)."""

from dataclasses import asdict

from fastapi import APIRouter
from pydantic import AwareDatetime, BaseModel, Field

from app.api.dependencies import CtxDep, UserDep
from app.api.schemas_auth import StrictModel
from app.api.schemas_manager import AttributeOut, FeatCardOut
from app.services import coach_card_service, coach_rating_service

router = APIRouter(prefix="/api/v1")


class CoachCardOut(BaseModel):
    user_id: int
    display_name: str
    formation: str | None
    style: str | None
    teams: list[str]
    media: int
    tier: str
    attributes: list[AttributeOut]
    calibration_left: int
    matches: int
    wins: int
    draws: int
    losses: int
    titles: int
    rating_average: float | None
    rating_votes: int
    feat_bonus: int = 0
    feats: list[FeatCardOut] = []


class CoachToRateOut(BaseModel):
    contract_id: int
    coach_id: int
    coach_name: str
    kickoff_at: AwareDatetime


class CoachRatingBody(StrictModel):
    stars: int = Field(ge=1, le=5)


@router.get("/coaches/{user_id}/card")
def coach_card(user_id: int, ctx: CtxDep, _user: UserDep) -> CoachCardOut:
    return CoachCardOut.model_validate(asdict(coach_card_service.card(ctx, user_id)))


@router.get("/contracts/{contract_id}/coach-rating")
def coach_to_rate(contract_id: int, ctx: CtxDep, user: UserDep) -> list[CoachToRateOut]:
    return [CoachToRateOut.model_validate(asdict(c)) for c in coach_rating_service.to_rate(ctx, user, contract_id)]


@router.post("/contracts/{contract_id}/coach-rating", status_code=201)
def rate_coach(contract_id: int, body: CoachRatingBody, ctx: CtxDep, user: UserDep) -> list[CoachToRateOut]:
    coach_rating_service.rate(ctx, user, contract_id, body.stars)
    return []
