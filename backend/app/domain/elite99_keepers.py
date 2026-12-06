"""Familia 99, arqueros: el gigante de piedra, el pulpo de ocho brazos y el ángel con las alas abiertas."""

from app.domain.elite99_helpers import clean, leagues, month_titles
from app.domain.legend_counts import count_where, sum_where
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import Legend, any_of, objective, rating_at_least, streak_where, won_final
from app.domain.prodigy_helpers import cups_won, not_lost, won

KEEPER = frozenset({"GK"})


def _played(_r: LegendRecord) -> bool:
    return True


GIGANTE = Legend("C99_GIGANTE", "El Gigante", (
    objective("150 atajadas.", lambda rs: sum_where(rs, lambda r: r.saves, 150)),
    objective("20 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 20)),
    objective("5 seguidos sin recibir gol.", lambda rs: streak_where(rs, clean, 5)),
    objective("3 penales atajados.", lambda rs: sum_where(rs, lambda r: r.penalties_saved, 3)),
    objective("Una final ganada sin recibir gol.", lambda rs: any_of(rs, lambda r: won_final(r) and clean(r))),
    leagues("1 liga ganada.", 1),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    objective("10 atajadas en un partido ganado.", lambda rs: any_of(rs, lambda r: won(r) and r.saves >= 10)),
    objective("Valoración de 8,5 o más en 10 partidos.", lambda rs: count_where(rs, rating_at_least(8.5), 10)),
    objective("40 victorias.", lambda rs: count_where(rs, won, 40)),
), KEEPER)

PULPO = Legend("C99_PULPO", "El Pulpo", (
    objective("200 atajadas.", lambda rs: sum_where(rs, lambda r: r.saves, 200)),
    objective("25 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 25)),
    leagues("3 ligas ganadas.", 3),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    objective("2 asistencias.", lambda rs: sum_where(rs, lambda r: r.assists, 2)),
    objective("8 seguidos sin perder.", lambda rs: streak_where(rs, not_lost, 8)),
    objective("5 penales atajados.", lambda rs: sum_where(rs, lambda r: r.penalties_saved, 5)),
    objective("Valoración de 9 o más en 5 partidos.", lambda rs: count_where(rs, rating_at_least(9), 5)),
    objective("30 partidos sin perder (en total).", lambda rs: count_where(rs, not_lost, 30)),
    objective("60 partidos jugados.", lambda rs: count_where(rs, _played, 60)),
), KEEPER)

ANGEL = Legend("C99_ANGEL", "El Ángel", (
    objective("3 penales atajados en finales o semifinales.",
              lambda rs: sum_where(rs, lambda r: r.penalties_saved if r.cup_final or r.cup_semi else 0, 3)),
    objective("2 copas ganadas.", lambda rs: cups_won(rs, 2)),
    leagues("2 ligas ganadas.", 2),
    objective("30 partidos sin recibir gol.", lambda rs: count_where(rs, clean, 30)),
    objective("6 seguidos sin recibir gol.", lambda rs: streak_where(rs, clean, 6)),
    objective("120 atajadas.", lambda rs: sum_where(rs, lambda r: r.saves, 120)),
    objective("Una final ganada atajando 8 o más.", lambda rs: any_of(rs, lambda r: won_final(r) and r.saves >= 8)),
    objective("50 victorias.", lambda rs: count_where(rs, won, 50)),
    month_titles("Jugador del Mes 1 vez.", 1),
    objective("80 partidos jugados.", lambda rs: count_where(rs, _played, 80)),
), KEEPER)
