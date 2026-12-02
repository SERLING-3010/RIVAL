"""Prodigios (Tarea 2): contexto del jugador para los 105 desafíos, sobre el de las láminas de leyenda.

Suma a `LegendContext` los datos de cartas y check-ins que las leyendas no traen. Las ayudas de los desafíos
viven en `legend_rules` y `legend_counts`; aquí solo se agregan las que falten.
"""

from dataclasses import dataclass, field

from app.domain.legend_rules import LegendContext


@dataclass(frozen=True)
class ProdigyContext(LegendContext):
    once_anio: int = 0  # cartas «Once del Año»
    feat_cards: int = 0  # cartas de hazaña
    legends_owned: frozenset[str] = frozenset()  # códigos LEYENDA_* de sus cartas especiales
    month_counts: dict[str, int] = field(default_factory=dict)  # «2026-11»: cartas «Jugador del Mes» del mes
    event_codes: frozenset[str] = frozenset()  # códigos distintos de cartas de evento («Carga completa»)
    checked_in: frozenset[int] = frozenset()  # contratos con su check-in; «Conexión estable» cuenta los de su planilla
    # Años (período «2026») con carta «Jugador del Mes» / «Once del Año»; «Render perfecto» pide ambos el mismo año.
    jm_years: frozenset[str] = frozenset()
    once_years: frozenset[str] = frozenset()
    # (equipo, copa): rondas de esa copa que el equipo jugó, con resultado confirmado («Proyección de copa»).
    cup_rounds: dict[tuple[int, int], frozenset[int]] = field(default_factory=dict)
