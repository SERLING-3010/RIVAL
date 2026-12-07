"""Rutas del DT invitado (Sprint 37): el administrador del equipo trae a un DT libre para un partido."""

from dataclasses import asdict

from fastapi import APIRouter, Query
from pydantic import AwareDatetime, BaseModel

from app.api.dependencies import CtxDep, UserDep
from app.api.schemas_auth import StrictModel
from app.services import coach_guest_service, coach_search

router = APIRouter(prefix="/api/v1")


class CoachGuestInviteBody(StrictModel):
    user_id: int


class CoachGuestDecisionBody(StrictModel):
    accept: bool


class CoachGuestOut(BaseModel):
    id: int
    contract_id: int
    team: str
    coach_id: int
    coach_name: str
    status: str
    kickoff_at: AwareDatetime


class FreeCoachOut(BaseModel):
    user_id: int
    display_name: str
    neighborhood: str
    city: str
    media: int
    tier: str
    formation: str | None
    style: str | None
    matches: int


def _out(view: coach_guest_service.CoachGuestView) -> CoachGuestOut:
    return CoachGuestOut.model_validate(asdict(view))


@router.get("/free-coaches")
def free_coaches(ctx: CtxDep, user: UserDep, sport: str = Query(max_length=20),
                 city: str = Query(min_length=1, max_length=60)) -> list[FreeCoachOut]:
    return [FreeCoachOut.model_validate(asdict(v)) for v in coach_search.free_coaches(ctx, user, sport, city)]


@router.get("/contracts/{contract_id}/coach-guests")
def contract_coach_guests(contract_id: int, ctx: CtxDep, user: UserDep) -> list[CoachGuestOut]:
    return [_out(v) for v in coach_guest_service.for_contract(ctx, user, contract_id)]


@router.post("/contracts/{contract_id}/coach-guests", status_code=201)
def invite_coach(contract_id: int, body: CoachGuestInviteBody, ctx: CtxDep, user: UserDep) -> CoachGuestOut:
    return _out(coach_guest_service.invite(ctx, user, contract_id, body.user_id))


@router.get("/me/coach-guest-invites")
def my_coach_invites(ctx: CtxDep, user: UserDep) -> list[CoachGuestOut]:
    return [_out(v) for v in coach_guest_service.mine(ctx, user)]


@router.post("/coach-guests/{guest_id}/decision")
def decide_coach_guest(guest_id: int, body: CoachGuestDecisionBody, ctx: CtxDep, user: UserDep) -> CoachGuestOut:
    return _out(coach_guest_service.decide(ctx, user, guest_id, body.accept))


@router.post("/coach-guests/{guest_id}/cancel")
def cancel_coach_guest(guest_id: int, ctx: CtxDep, user: UserDep) -> CoachGuestOut:
    return _out(coach_guest_service.cancel(ctx, user, guest_id))
