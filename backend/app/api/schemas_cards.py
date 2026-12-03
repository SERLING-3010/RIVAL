"""Esquemas de las cartas de evento y de la carta que se muestra (Sprint 36)."""

from typing import Literal

from pydantic import AwareDatetime, BaseModel

from app.api.schemas_auth import StrictModel
from app.services.event_card_service import EventCardView
from app.services.showcase_service import ShowcaseView


class EventCardOut(BaseModel):
    id: int
    code: str
    label: str
    city: str
    media: int
    attributes: list[dict[str, object]]
    facts: dict[str, object]
    earned_at: AwareDatetime


class ShowcaseOut(BaseModel):
    kind: str
    ref: str
    event: EventCardOut | None = None
    karma: Literal["HEROE", "VILLANO"] | None = None  # solo PRODIGY: el color de la carta


class EarnedProdigyOut(BaseModel):
    code: str
    title: str
    earned_at: AwareDatetime
    earned_side: Literal["HEROE", "VILLANO"] | None  # karma con que se ganó; sin dato en las anteriores al aviso


class ShowcaseBody(StrictModel):
    kind: str | None = None  # TIER, FEAT o EVENT; sin dato, vuelve a su mejor carta
    ref: str | None = None


def event_out(v: EventCardView) -> EventCardOut:
    return EventCardOut(id=v.id, code=v.code, label=v.label, city=v.city, media=v.media, attributes=v.attributes,
                        facts=v.facts, earned_at=v.earned_at)


def showcase_out(v: ShowcaseView | None) -> ShowcaseOut | None:
    if v is None:
        return None
    return ShowcaseOut.model_validate({"kind": v.kind, "ref": v.ref, "karma": v.karma,
                                       "event": event_out(v.event) if v.event else None})
