"""Prodigio Escarcha (media 95): sangre fría en el último segundo. Sus 15 desafíos, en el orden del lienzo."""

from app.domain.legend_counts import count_where, sum_where
from app.domain.legend_record import LegendRecord, in_stoppage, tie_breakers
from app.domain.legend_rules import Legend, my_goals, objective, rating_at_least, streak_where, won_final
from app.domain.prodigy_helpers import giant_win, kind, my_stoppage_winner, one_goal_win

THAW = 2  # goles que perdía al descanso (Deshielo)


def _thaw(r: LegendRecord) -> bool:
    """Victoria que perdía por 2 o más al descanso."""
    return r.result == "W" and r.half_time is not None and r.half_time[1] - r.half_time[0] >= THAW


def _not_lost(r: LegendRecord) -> bool:
    return r.result != "L"


ESCARCHA = Legend("PRODIGIO_ESCARCHA", "Escarcha", (
    objective("Doble olímpico. 2 goles olímpicos confirmados.", lambda rs: sum_where(rs, kind("OLIMPICO"), 2)),
    objective("Pulso helado. 5 penales confirmados en victorias por un gol.",
              lambda rs: sum_where(rs, lambda r: kind("PENAL")(r) if one_goal_win(r) else 0, 5)),
    objective("Último segundo. Gol de la victoria en el descuento, 5 veces.",
              lambda rs: count_where(rs, my_stoppage_winner, 5), live=True),
    objective("Glaciar. 20 partidos seguidos sin perder.", lambda rs: streak_where(rs, _not_lost, 20)),
    objective("La mínima helada. 8 victorias 1-0 con tu gol.",
              lambda rs: count_where(rs, lambda r: r.result == "W" and (r.scored, r.conceded) == (1, 0)
                                     and r.goals > 0, 8)),
    objective("Deshielo. Gana 2 partidos que perdías por 2 al descanso.",
              lambda rs: count_where(rs, _thaw, 2), live=True),
    objective("Comba fría. 5 goles de tiro libre confirmados.", lambda rs: sum_where(rs, kind("TIRO_LIBRE"), 5)),
    objective("Final congelada. Marca en 2 finales de copa ganadas.",
              lambda rs: count_where(rs, lambda r: won_final(r) and r.goals > 0, 2)),
    objective("Muro de hielo. 15 partidos seguidos sin recibir más de un gol.",
              lambda rs: streak_where(rs, lambda r: r.conceded <= 1, 15)),
    objective("Rompehielos. Gana 10 veces contra equipos con 200 puntos más de nivel.",
              lambda rs: count_where(rs, giant_win, 10)),
    objective("Fortaleza. 15 partidos seguidos de local sin perder.",
              lambda rs: streak_where([r for r in rs if not r.away], _not_lost, 15)),
    objective("Por la mínima. Gol en 10 victorias por un gol.",
              lambda rs: count_where(rs, lambda r: one_goal_win(r) and r.goals > 0, 10)),
    objective("Quiebre. 15 goles que rompen un empate.", lambda rs: sum_where(rs, lambda r: len(tie_breakers(r)), 15),
              live=True),
    objective("Temple. Valoración de 8,5 o más en 20 partidos seguidos.",
              lambda rs: streak_where(rs, rating_at_least(8.5), 20)),
    objective("Invierno eterno. Gol en el descuento en 10 partidos distintos.",
              lambda rs: count_where(rs, lambda r: any(in_stoppage(e, r) for e in my_goals(r)), 10), live=True),
))
