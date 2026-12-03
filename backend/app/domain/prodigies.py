"""Registro de las cartas Prodigio, en el orden del lienzo, su media mínima y su avance para un jugador."""

from app.domain.feat_rules import Progress
from app.domain.legend_rules import Legend
from app.domain.prodigy_brasa import BRASA
from app.domain.prodigy_ceniza import CENIZA
from app.domain.prodigy_escarcha import ESCARCHA
from app.domain.prodigy_holograma import HOLOGRAMA
from app.domain.prodigy_hormigon import HORMIGON
from app.domain.prodigy_neon import NEON
from app.domain.prodigy_rules import ProdigyContext
from app.domain.prodigy_voltaje import VOLTAJE

ALL: tuple[Legend, ...] = (VOLTAJE, ESCARCHA, BRASA, CENIZA, NEON, HORMIGON, HOLOGRAMA)
CODES: tuple[str, ...] = tuple(card.code for card in ALL)

# Media mínima al completar el desafío 15.
MIN_MEDIA: dict[str, int] = {
    "PRODIGIO_VOLTAJE": 95,
    "PRODIGIO_ESCARCHA": 95,
    "PRODIGIO_BRASA": 96,
    "PRODIGIO_CENIZA": 96,
    "PRODIGIO_NEON": 97,
    "PRODIGIO_HORMIGON": 97,
    "PRODIGIO_HOLOGRAMA": 97,
}


def progress(ctx: ProdigyContext) -> list[tuple[Legend, list[Progress]]]:
    """Avance de cada desafío de cada carta; la media y la entrega las revisa el servicio."""
    return [(card, [o.measure(ctx) for o in card.objectives]) for card in ALL]
