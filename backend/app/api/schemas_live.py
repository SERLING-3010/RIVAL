"""Esquemas del partido en vivo (Sprint 39)."""

from typing import Literal

from pydantic import AwareDatetime, BaseModel, Field

from app.api.schemas_auth import StrictModel
from app.services.live_queries import LiveView


class LiveStartIn(StrictModel):
    mode: Literal["HALVES_45", "HALVES_25", "FREE"] | None = None


class LiveGoalIn(StrictModel):
    team_id: int
    scorer_id: int | None = None
    kind: str | None = Field(default=None, max_length=30)
    client_ref: str | None = Field(default=None, max_length=40)  # reintento: el mismo gol no se duplica


class LiveGoalOut(BaseModel):
    id: int
    team_id: int
    scorer_id: int | None
    scorer_name: str | None
    kind: str | None
    period: int
    minute: int
    added: int
    can_remove: bool


class EligibleOut(BaseModel):
    user_id: int
    display_name: str


class LiveOut(BaseModel):
    contract_id: int
    mode: str
    phase: str
    half_minutes: int | None
    first_half_start: AwareDatetime
    first_half_end: AwareDatetime | None
    second_half_start: AwareDatetime | None
    ended_at: AwareDatetime | None
    auto_ended: bool
    started_by_name: str
    host_score: int
    guest_score: int
    goals: list[LiveGoalOut]
    can_control: bool
    can_score_for: list[int]
    eligible: dict[int, list[EligibleOut]]
    first_seconds: int | None
    second_seconds: int | None
    total_seconds: int | None
    server_now: AwareDatetime


def live_out(view: LiveView) -> LiveOut:
    return LiveOut(
        contract_id=view.contract_id, mode=view.mode, phase=view.phase, half_minutes=view.half_minutes,
        first_half_start=view.first_half_start, first_half_end=view.first_half_end,
        second_half_start=view.second_half_start, ended_at=view.ended_at, auto_ended=view.auto_ended,
        started_by_name=view.started_by_name, host_score=view.host_score, guest_score=view.guest_score,
        goals=[LiveGoalOut(**g.__dict__) for g in view.goals], can_control=view.can_control,
        can_score_for=view.can_score_for,
        eligible={t: [EligibleOut(user_id=u, display_name=n) for u, n in players] for t, players in view.eligible.items()},
        first_seconds=view.first_seconds, second_seconds=view.second_seconds, total_seconds=view.total_seconds,
        server_now=view.server_now)
