"""Esquemas del modo manager (Sprint 7)."""

from typing import Literal

from pydantic import AwareDatetime, BaseModel, Field

from app.api.schemas_auth import StrictModel
from app.api.schemas_cards import EarnedProdigyOut, EventCardOut, ShowcaseOut
from app.api.schemas_teams import TeamSummaryOut


class ListingBody(StrictModel):
    user_id: int
    listed: bool


class TransferOfferBody(StrictModel):
    player_id: int
    amount: int = Field(ge=1, le=1_000_000)


class LineupEntry(StrictModel):
    user_id: int
    goals: int = Field(ge=0, le=999)
    kinds: list[str] = Field(default_factory=list, max_length=999)  # tipos de gol (Sprint 23)


class LineupBody(StrictModel):
    players: list[LineupEntry] = Field(min_length=1, max_length=40)


class FeatGoalOut(BaseModel):
    label: str
    current: int
    target: int


class SpecialCardOut(BaseModel):
    code: str
    min_media: int
    earned_at: AwareDatetime | None
    goals: list[FeatGoalOut]


class FeatCardOut(BaseModel):
    code: str
    bonus: int
    goal: str
    current: int
    target: int
    earned_at: AwareDatetime | None


class AttributeOut(BaseModel):
    code: str
    value: int
    progress: int


class CardFaceOut(BaseModel):
    media: int
    tier: str
    next_tier: str | None
    media_to_next: int
    display_tier: str
    market_value: int
    specials: list[SpecialCardOut]
    hat_tricks: int
    check_ins: int
    recent: list[str]
    badges: list[str]
    attribute_kind: str
    attributes: list[AttributeOut]
    calibration_left: int
    feat_bonus: int
    feats: list[FeatCardOut]
    prodigies: list[EarnedProdigyOut] = []  # Prodigios ganados: el teléfono revela los nuevos
    prodigy_karma: Literal["HEROE", "VILLANO"] | None = None


class PlayerCardOut(BaseModel):
    user_id: int
    display_name: str
    position: str | None
    sports: list[str]
    teams: list[TeamSummaryOut]
    matches: int
    goals: int
    wins: int
    draws: int
    losses: int
    rating_average: float | None
    rating_votes: int
    card: CardFaceOut
    nickname: str | None = None
    preferred_foot: str | None = None
    card_name: str | None = None
    events: list[EventCardOut] = []  # Sprint 36
    showcase: ShowcaseOut | None = None


class MarketItemOut(BaseModel):
    player_id: int
    display_name: str
    position: str | None
    team: TeamSummaryOut
    matches: int
    goals: int


class TransferOfferOut(BaseModel):
    id: int
    player_id: int
    player_name: str
    from_team: TeamSummaryOut
    to_team: TeamSummaryOut
    amount: int
    status: str
    created_at: AwareDatetime


class CoinEntryOut(BaseModel):
    amount: int
    reason: str
    reference: str | None
    created_at: AwareDatetime


class SquadMemberOut(BaseModel):
    user_id: int
    display_name: str
    role: str
    position: str | None
    listed: bool
    matches: int
    goals: int


class TeamManagerOut(BaseModel):
    team: TeamSummaryOut
    is_admin: bool
    balance: int
    level: int | None
    level_rd: int | None
    level_matches: int
    history: list[CoinEntryOut]
    squad: list[SquadMemberOut]
    offers_received: list[TransferOfferOut]
    offers_sent: list[TransferOfferOut]
