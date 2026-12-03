"""Asistencias y atajadas (cartas de 99): ver las del partido y que el rival las confirme o rechace."""

from dataclasses import asdict

from fastapi import APIRouter
from pydantic import AwareDatetime, BaseModel

from app.api.dependencies import CtxDep, UserDep
from app.api.schemas_auth import StrictModel
from app.services import stat_claim_service

router = APIRouter(prefix="/api/v1")


class StatClaimOut(BaseModel):
    id: int
    team_id: int
    user_id: int
    display_name: str
    stat: str
    amount: int
    status: str
    claimed_at: AwareDatetime
    can_decide: bool


class StatClaimDecisionBody(StrictModel):
    accept: bool


@router.get("/contracts/{contract_id}/stat-claims")
def list_stat_claims(contract_id: int, ctx: CtxDep, user: UserDep) -> list[StatClaimOut]:
    return [StatClaimOut.model_validate(asdict(v)) for v in stat_claim_service.claims(ctx, user, contract_id)]


@router.post("/stat-claims/{claim_id}/decision")
def decide_stat_claim(claim_id: int, body: StatClaimDecisionBody, ctx: CtxDep, user: UserDep) -> dict[str, str]:
    claim = stat_claim_service.decide(ctx, user, claim_id, body.accept)
    return {"status": claim.status}
