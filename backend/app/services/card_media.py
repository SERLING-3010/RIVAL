"""La media de la carta, calculada igual para la ficha y para las cartas 99."""

from app.domain import attribute_rules
from app.services import attribute_service, feat_card_service
from app.services.attribute_service import AttributeSheet
from app.services.context import ServiceContext
from app.services.feat_card_service import FeatView


def feats_and_sheet(ctx: ServiceContext, user_id: int, position: str | None) -> tuple[list[FeatView], AttributeSheet]:
    """Primero las hazañas (su bono entra en la media, Sprint 31) y después la ficha de atributos."""
    feats = feat_card_service.refresh(ctx, user_id, attribute_rules.kind(position))
    return feats, attribute_service.sheet(ctx, user_id, position)
