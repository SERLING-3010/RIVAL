"""Prodigio Brasa (media 96): goleadas, pókers y todos los tipos de gol. Sus 15 desafíos, en el orden del lienzo."""

from app.domain.feat_rules import Progress
from app.domain.legend_counts import count_where, sum_where, window_days, window_n
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import (
    Legend, LegendContext, Objective, any_of, best_of, burst, my_goals, objective, streak_where,
)
from app.domain.prodigy_helpers import (
    both_halves, cards, goal_sum, kind, kinds_done, margin, months_in_a_row, scored, top_scorer_months,
)

ARSENAL = ("CABEZA", "PENAL", "TIRO_LIBRE", "CHILENA", "OLIMPICO")
FORGE_SPAN, FORGE_WINS = 25, 20


def _won(r: LegendRecord) -> bool:
    return r.result == "W"


def _wins(chunk: list[LegendRecord]) -> int:
    return sum(1 for r in chunk if _won(r))


def _red_months(ctx: LegendContext) -> Progress:
    """Máximo goleador de su equipo (sin empate y con gol) en 6 meses calendario seguidos."""
    return months_in_a_row(top_scorer_months(ctx), 6)


BRASA = Legend("PRODIGIO_BRASA", "Brasa", (
    objective("Triple póker. 3 partidos con 4 goles o más.", lambda rs: count_where(rs, lambda r: r.goals >= 4, 3)),
    objective("Doble manita. 2 partidos con 5 goles o más.", lambda rs: count_where(rs, lambda r: r.goals >= 5, 2)),
    objective("Incendio. 30 goles en 30 días.", lambda rs: window_days(rs, 30, goal_sum, 30, counts=scored)),
    objective("Combustión. Hat-trick en 3 partidos seguidos.",
              lambda rs: streak_where(rs, lambda r: r.goals >= 3, 3)),
    objective("Llama eterna. Gol en 15 partidos seguidos.", lambda rs: streak_where(rs, scored, 15)),
    objective("Cabezazo de fuego. 10 goles de cabeza confirmados.", lambda rs: sum_where(rs, kind("CABEZA"), 10)),
    objective("Fuego en ambos tiempos. Gol en los dos tiempos en 15 partidos.",
              lambda rs: count_where(rs, both_halves, 15), live=True),
    objective("Final en llamas. Hat-trick en una final de copa.",
              lambda rs: any_of(rs, lambda r: r.cup_final and r.goals >= 3)),
    objective("Arrasar. Tu equipo gana por 7 goles o más.", lambda rs: best_of(rs, margin, 7)),
    objective("Arsenal completo. Goles de cabeza, penal, tiro libre, chilena y olímpico.",
              lambda rs: kinds_done(rs, ARSENAL)),
    objective("Erupción. 4 goles tuyos en 15 minutos o menos.",
              lambda rs: best_of(rs, lambda r: burst(my_goals(r), 15), 4), live=True),
    Objective("Seis meses al rojo. Máximo goleador de tu equipo 6 meses seguidos.", False, _red_months),
    objective("Hoguera. 120 goles.", lambda rs: sum_where(rs, lambda r: r.goals, 120)),
    objective("Forja. Victoria en 20 de 25 partidos seguidos.",
              lambda rs: window_n(rs, FORGE_SPAN, _wins, FORGE_WINS, counts=_won)),
    cards("Once ardiente. Carta de evento «Once del Año».", lambda c: c.once_anio, 1),
))
