"""Registro de la familia 99: las 20 cartas en el orden del diseño, su posición y su avance para un jugador."""

from app.domain.elite99_defenders import CANON, COLOSO, GLADIADOR, LEON
from app.domain.elite99_forwards import ALIEN, ANDROIDE, CABRA, TORTUGA
from app.domain.elite99_keepers import ANGEL, GIGANTE, PULPO
from app.domain.elite99_mids import AJEDRECISTA, ARQUITECTO, COLIBRI, FRANCOTIRADOR, METRONOMO
from app.domain.elite99_strikers import FARAON, LOBO, MAGO, RINOCERONTE
from app.domain.feat_rules import Progress
from app.domain.legend_rules import Legend, LegendContext

ALL: tuple[Legend, ...] = (
    GIGANTE, PULPO, ANGEL,
    GLADIADOR, COLOSO, LEON, CANON,
    AJEDRECISTA, ARQUITECTO, COLIBRI, FRANCOTIRADOR, METRONOMO,
    CABRA, ALIEN, ANDROIDE, TORTUGA, MAGO, FARAON, RINOCERONTE, LOBO,
)
CODES: tuple[str, ...] = tuple(card.code for card in ALL)
POSITION: dict[str, str] = {
    card.code: next(iter(card.positions or frozenset())) for card in ALL
}


def progress(ctx: LegendContext) -> list[tuple[Legend, list[Progress]]]:
    """Avance de cada objetivo de cada carta; la media, la posición y la entrega las revisa el servicio."""
    return [(card, [o.measure(ctx) for o in card.objectives]) for card in ALL]
