"""Rutas de refuerzos (Sprint 32): un equipo invita a un agente libre a un partido y él decide."""

from dataclasses import asdict

from fastapi import APIRouter
from pydantic import AwareDatetime, BaseModel

from app.api.dependencies import CtxDep, UserDep
from app.api.schemas_auth import StrictModel
from app.services import guest_service

router = APIRouter(prefix="/api/v1")


class GuestInviteBody(StrictModel):
    user_id: int


class GuestDecisionBody(StrictModel):
    accept: bool


class GuestOut(BaseModel):
    id: int
    contract_id: int
    team: str
    user_id: int
    player_name: str
    status: str
    kickoff_at: AwareDatetime


def _out(view: guest_service.GuestView) -> GuestOut:
    return GuestOut.model_validate(asdict(view))


@router.get("/contracts/{contract_id}/guests")
def contract_guests(contract_id: int, ctx: CtxDep, user: UserDep) -> list[GuestOut]:
    return [_out(v) for v in guest_service.for_contract(ctx, user, contract_id)]


@router.post("/contracts/{contract_id}/guests", status_code=201)
def invite_guest(contract_id: int, body: GuestInviteBody, ctx: CtxDep, user: UserDep) -> GuestOut:
    return _out(guest_service.invite(ctx, user, contract_id, body.user_id))


@router.get("/me/guest-invites")
def my_guest_invites(ctx: CtxDep, user: UserDep) -> list[GuestOut]:
    return [_out(v) for v in guest_service.mine(ctx, user)]


@router.post("/guests/{guest_id}/decision")
def decide_guest(guest_id: int, body: GuestDecisionBody, ctx: CtxDep, user: UserDep) -> GuestOut:
    return _out(guest_service.decide(ctx, user, guest_id, body.accept))


@router.post("/guests/{guest_id}/cancel")
def cancel_guest(guest_id: int, ctx: CtxDep, user: UserDep) -> GuestOut:
    return _out(guest_service.cancel(ctx, user, guest_id))
