"""Registro de las 8 láminas de leyenda, en el orden del lienzo, y su avance para un jugador."""

from app.domain.feat_rules import Progress
from app.domain.legend_fire_ice import FUEGO, HIELO
from app.domain.legend_ghost_eclipse import ECLIPSE, FANTASMA
from app.domain.legend_hurricane_venom import HURACAN, VENENO
from app.domain.legend_rules import Legend, LegendContext
from app.domain.legend_storm_titan import RAYO, TITAN

ALL: tuple[Legend, ...] = (FUEGO, HIELO, RAYO, TITAN, HURACAN, VENENO, FANTASMA, ECLIPSE)
CODES: tuple[str, ...] = tuple(legend.code for legend in ALL)


def progress(ctx: LegendContext) -> list[tuple[Legend, list[Progress]]]:
    """Avance de cada objetivo de cada lámina; la posición (Titán) y la media las revisa la entrega."""
    return [(legend, [o.measure(ctx) for o in legend.objectives]) for legend in ALL]
