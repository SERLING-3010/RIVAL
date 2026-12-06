"""Familia 99, medios: la mano con una pieza de ajedrez, el compás con su plano, el colibrí, la mira y el metrónomo."""

from app.domain.elite99_helpers import clean, leagues, month_titles, played
from app.domain.legend_counts import count_where, sum_where
from app.domain.legend_rules import (
    Legend, Objective, any_of, attendance, objective, rating_at_least, streak_where,
)
from app.domain.prodigy_helpers import cups_won, kind, not_lost, won

MIDFIELDER = frozenset({"MID"})


def assists(n: int) -> Objective:
    return objective(f"{n} asistencias.", lambda rs: sum_where(rs, lambda r: r.assists, n))


def goals(n: int) -> Objective:
    return objective(f"{n} goles.", lambda rs: sum_where(rs, lambda r: r.goals, n))


def wins(n: int) -> Objective:
    return objective(f"{n} victorias.", lambda rs: count_where(rs, won, n))


AJEDRECISTA = Legend("C99_AJEDRECISTA", "El Ajedrecista", (
    assists(25),
    objective("4 copas ganadas.", lambda rs: cups_won(rs, 4)),
    leagues("2 ligas ganadas.", 2),
    month_titles("Jugador del Mes 2 veces.", 2),
    objective("Valoración de 9 o más en 10 partidos.", lambda rs: count_where(rs, rating_at_least(9), 10)),
    goals(15),
    played("100 partidos jugados.", 100),
    wins(60),
    objective("Asistencia en 3 finales.",
              lambda rs: count_where(rs, lambda r: r.cup_final and r.assists > 0, 3)),
    objective("12 seguidos sin perder.", lambda rs: streak_where(rs, not_lost, 12)),
), MIDFIELDER)

ARQUITECTO = Legend("C99_ARQUITECTO", "El Arquitecto", (
    objective("6 goles de tiro libre.", lambda rs: sum_where(rs, kind("TIRO_LIBRE"), 6)),
    assists(30),
    leagues("3 ligas ganadas.", 3),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    objective("5 penales convertidos.", lambda rs: sum_where(rs, kind("PENAL"), 5)),
    objective("Valoración de 8,5 o más en 20 partidos.", lambda rs: count_where(rs, rating_at_least(8.5), 20)),
    objective("Asistencia en 5 seguidos.", lambda rs: streak_where(rs, lambda r: r.assists > 0, 5)),
    wins(50),
    objective("Un gol olímpico o de tiro libre en una final.",
              lambda rs: any_of(rs, lambda r: r.cup_final
                                and (r.kinds.get("OLIMPICO", 0) + r.kinds.get("TIRO_LIBRE", 0)) > 0)),
    played("80 partidos jugados.", 80),
), MIDFIELDER)

COLIBRI = Legend("C99_COLIBRI", "El Colibrí", (
    played("120 partidos jugados.", 120),
    Objective("30 seguidos jugados con su equipo.", False, lambda c: attendance(c, 30)),
    leagues("2 ligas ganadas.", 2),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    objective("25 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 25)),
    assists(15),
    objective("Valoración de 8,5 o más en 25 partidos.", lambda rs: count_where(rs, rating_at_least(8.5), 25)),
    wins(70),
    objective("15 seguidos sin perder.", lambda rs: streak_where(rs, not_lost, 15)),
    month_titles("Jugador del Mes 1 vez.", 1),
), MIDFIELDER)

FRANCOTIRADOR = Legend("C99_FRANCOTIRADOR", "El Francotirador", (
    assists(40),
    goals(25),
    objective("3 asistencias en un partido, 3 veces.", lambda rs: count_where(rs, lambda r: r.assists >= 3, 3)),
    leagues("2 ligas ganadas.", 2),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    objective("4 goles de tiro libre.", lambda rs: sum_where(rs, kind("TIRO_LIBRE"), 4)),
    objective("Gol y asistencia en el mismo partido 10 veces.",
              lambda rs: count_where(rs, lambda r: r.goals > 0 and r.assists > 0, 10)),
    month_titles("Jugador del Mes 2 veces.", 2),
    objective("Valoración de 9 o más en 10 partidos.", lambda rs: count_where(rs, rating_at_least(9), 10)),
    wins(60),
), MIDFIELDER)

METRONOMO = Legend("C99_METRONOMO", "El Metrónomo", (
    assists(35),
    leagues("4 ligas ganadas.", 4),
    objective("2 copas ganadas.", lambda rs: cups_won(rs, 2)),
    objective("20 seguidos sin perder.", lambda rs: streak_where(rs, not_lost, 20)),
    played("120 partidos jugados.", 120),
    objective("Valoración de 8,5 o más en 30 partidos.", lambda rs: count_where(rs, rating_at_least(8.5), 30)),
    objective("Asistencia en 2 finales.",
              lambda rs: count_where(rs, lambda r: r.cup_final and r.assists > 0, 2)),
    wins(80),
    objective("25 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 25)),
    month_titles("Jugador del Mes 2 veces.", 2),
), MIDFIELDER)
