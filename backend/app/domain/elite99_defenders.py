"""Familia 99, defensas: el gladiador con casco y escudo, el coloso sereno, el león de melena y el cañón."""

from app.domain.elite99_helpers import clean, leader_wins, leagues
from app.domain.legend_counts import count_where, sum_where
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import (
    Legend, Objective, any_of, attendance, objective, rating_at_least, streak_where, won_final,
)
from app.domain.prodigy_helpers import cups_won, kind, not_lost, won

DEFENDER = frozenset({"DEF"})


def _played(_r: LegendRecord) -> bool:
    return True


GLADIADOR = Legend("C99_GLADIADOR", "El Gladiador", (
    objective("10 goles de cabeza.", lambda rs: sum_where(rs, kind("CABEZA"), 10)),
    objective("Gol en 2 finales.", lambda rs: count_where(rs, lambda r: r.cup_final and r.goals > 0, 2)),
    objective("4 copas ganadas.", lambda rs: cups_won(rs, 4)),
    leagues("3 ligas ganadas.", 3),
    objective("5 penales convertidos.", lambda rs: sum_where(rs, kind("PENAL"), 5)),
    objective("20 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 20)),
    objective("Gol de cabeza en una final ganada.",
              lambda rs: any_of(rs, lambda r: won_final(r) and r.kinds.get("CABEZA", 0) > 0)),
    objective("15 goles.", lambda rs: sum_where(rs, lambda r: r.goals, 15)),
    objective("50 victorias.", lambda rs: count_where(rs, won, 50)),
    objective("Valoración de 8,5 o más en 15 partidos.", lambda rs: count_where(rs, rating_at_least(8.5), 15)),
), DEFENDER)

COLOSO = Legend("C99_COLOSO", "El Coloso", (
    objective("25 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 25)),
    objective("20 seguidos sin perder.", lambda rs: streak_where(rs, not_lost, 20)),
    leagues("1 liga ganada.", 1),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    objective("Valoración de 8,5 o más en 20 partidos.", lambda rs: count_where(rs, rating_at_least(8.5), 20)),
    objective("8 goles de cabeza.", lambda rs: sum_where(rs, kind("CABEZA"), 8)),
    objective("5 seguidos sin recibir gol.", lambda rs: streak_where(rs, clean, 5)),
    objective("40 victorias.", lambda rs: count_where(rs, won, 40)),
    objective("70 partidos jugados.", lambda rs: count_where(rs, _played, 70)),
    leader_wins("3 victorias contra el primero de la tabla.", 3),
), DEFENDER)

LEON = Legend("C99_LEON", "El León", (
    objective("30 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 30)),
    leagues("3 ligas ganadas.", 3),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    objective("5 goles de cabeza.", lambda rs: sum_where(rs, kind("CABEZA"), 5)),
    objective("100 partidos jugados.", lambda rs: count_where(rs, _played, 100)),
    Objective("15 seguidos jugados con su equipo.", False, lambda c: attendance(c, 15)),
    objective("Gol en una final.", lambda rs: any_of(rs, lambda r: r.cup_final and r.goals > 0)),
    objective("60 victorias.", lambda rs: count_where(rs, won, 60)),
    objective("Valoración de 8 o más en 25 partidos.", lambda rs: count_where(rs, rating_at_least(8), 25)),
    objective("Una final ganada sin recibir gol.", lambda rs: any_of(rs, lambda r: won_final(r) and clean(r))),
), DEFENDER)

CANON = Legend("C99_CANON", "El Cañón", (
    objective("8 goles de tiro libre.", lambda rs: sum_where(rs, kind("TIRO_LIBRE"), 8)),
    objective("15 asistencias.", lambda rs: sum_where(rs, lambda r: r.assists, 15)),
    leagues("3 ligas ganadas.", 3),
    objective("3 copas ganadas.", lambda rs: cups_won(rs, 3)),
    objective("15 goles.", lambda rs: sum_where(rs, lambda r: r.goals, 15)),
    objective("Un gol de tiro libre en una final.",
              lambda rs: any_of(rs, lambda r: r.cup_final and r.kinds.get("TIRO_LIBRE", 0) > 0)),
    objective("20 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 20)),
    objective("50 victorias.", lambda rs: count_where(rs, won, 50)),
    objective("Gol y asistencia en el mismo partido 5 veces.",
              lambda rs: count_where(rs, lambda r: r.goals > 0 and r.assists > 0, 5)),
    objective("80 partidos jugados.", lambda rs: count_where(rs, _played, 80)),
), DEFENDER)
