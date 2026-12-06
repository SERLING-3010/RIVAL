"""Familia 99, delanteros: la cabra de cuernos curvos, el alien, el androide con visor y la tortuga guerrera original."""

from app.domain.elite99_helpers import cup_scorer, leagues, month_titles
from app.domain.elite99_mids import assists, goals, wins
from app.domain.legend_counts import count_where, sum_where, window_days
from app.domain.legend_rules import Legend, Objective, any_of, distinct, objective, rating_at_least, streak_where
from app.domain.prodigy_helpers import cups_won, goal_sum, kind, scored

FORWARD = frozenset({"FWD"})


def hat_tricks(n: int) -> Objective:
    return objective(f"{n} hat-tricks.", lambda rs: count_where(rs, lambda r: r.goals >= 3, n))


def goal_streak(n: int) -> Objective:
    return objective(f"Gol en {n} seguidos.", lambda rs: streak_where(rs, scored, n))


def kind_goals(n: int, label: str, name: str) -> Objective:
    return objective(f"{n} {label}.", lambda rs: sum_where(rs, kind(name), n))


def rivals_scored(n: int) -> Objective:
    return objective(f"Gol a {n} rivales distintos.", lambda rs: distinct(rs, scored, lambda r: r.opponent_id, n))


def goal_and_assist(n: int) -> Objective:
    return objective(f"Gol y asistencia en el mismo partido {n} veces.",
                     lambda rs: count_where(rs, lambda r: r.goals > 0 and r.assists > 0, n))


def rated_nine(n: int) -> Objective:
    return objective(f"Valoración de 9 o más en {n} partidos.", lambda rs: count_where(rs, rating_at_least(9), n))


CABRA = Legend("C99_CABRA", "La Cabra", (
    leagues("3 ligas ganadas.", 3),
    objective("3 copas ganadas.", lambda rs: cups_won(rs, 3)),
    goals(60),
    kind_goals(12, "goles de cabeza", "CABEZA"),
    kind_goals(6, "goles de tiro libre", "TIRO_LIBRE"),
    kind_goals(12, "penales convertidos", "PENAL"),
    objective("Gol en 3 finales.", lambda rs: count_where(rs, lambda r: r.cup_final and r.goals > 0, 3)),
    hat_tricks(6),
    goal_streak(10),
    month_titles("Jugador del Mes 3 veces.", 3),
), FORWARD)

ALIEN = Legend("C99_ALIEN", "El Alien", (
    goals(50),
    assists(35),
    month_titles("Jugador del Mes 5 veces.", 5),
    leagues("4 ligas ganadas.", 4),
    objective("2 copas ganadas.", lambda rs: cups_won(rs, 2)),
    goal_and_assist(15),
    kind_goals(6, "goles de tiro libre", "TIRO_LIBRE"),
    hat_tricks(4),
    rated_nine(15),
    rivals_scored(25),
), FORWARD)

ANDROIDE = Legend("C99_ANDROIDE", "El Androide", (
    goals(70),
    hat_tricks(8),
    objective("4 goles en un partido, 2 veces.", lambda rs: count_where(rs, lambda r: r.goals >= 4, 2)),
    objective("2 goles o más en 5 seguidos.", lambda rs: streak_where(rs, lambda r: r.goals >= 2, 5)),
    goal_streak(8),
    objective("12 goles en 30 días.", lambda rs: window_days(rs, 30, goal_sum, 12, counts=scored)),
    cup_scorer("Goleador de una copa.", 1),
    leagues("1 liga ganada.", 1),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    kind_goals(15, "goles de cabeza", "CABEZA"),
), FORWARD)

TORTUGA = Legend("C99_TORTUGA", "La Tortuga Guerrera", (
    objective("Hat-trick en una final.", lambda rs: any_of(rs, lambda r: r.cup_final and r.goals >= 3)),
    goals(50),
    leagues("2 ligas ganadas.", 2),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    assists(15),
    goal_streak(6),
    objective("15 goles de visitante.", lambda rs: sum_where(rs, lambda r: r.goals if r.away else 0, 15)),
    month_titles("Jugador del Mes 2 veces.", 2),
    rivals_scored(20),
    hat_tricks(4),
), FORWARD)
