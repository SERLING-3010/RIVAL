"""Familia 99, goleadores: el mago con sombrero y varita, el faraón con su tocado, el rinoceronte y el lobo."""

from app.domain.elite99_forwards import (
    FORWARD, goal_and_assist, goal_streak, hat_tricks, kind_goals, rated_nine, rivals_scored,
)
from app.domain.elite99_helpers import cup_scorer, leagues, month_titles
from app.domain.elite99_mids import assists, goals, wins
from app.domain.legend_counts import sum_where, window_days
from app.domain.legend_rules import Legend, any_of, best_of, objective, won_final
from app.domain.prodigy_helpers import cups_won, goal_sum, scored

MAGO = Legend("C99_MAGO", "El Mago", (
    assists(30),
    goals(35),
    objective("2 goles olímpicos o de chilena.",
              lambda rs: sum_where(rs, lambda r: r.kinds.get("OLIMPICO", 0) + r.kinds.get("CHILENA", 0), 2)),
    kind_goals(5, "goles de tiro libre", "TIRO_LIBRE"),
    goal_and_assist(12),
    rated_nine(12),
    leagues("2 ligas ganadas.", 2),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    kind_goals(8, "penales convertidos", "PENAL"),
    month_titles("Jugador del Mes 2 veces.", 2),
), FORWARD)

FARAON = Legend("C99_FARAON", "El Faraón", (
    goals(50),
    goal_streak(7),
    assists(20),
    leagues("1 liga ganada.", 1),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    month_titles("Jugador del Mes 3 veces.", 3),
    kind_goals(10, "penales convertidos", "PENAL"),
    cup_scorer("Goleador de una copa.", 1),
    objective("15 goles de visitante.", lambda rs: sum_where(rs, lambda r: r.goals if r.away else 0, 15)),
    wins(60),
), FORWARD)

RINOCERONTE = Legend("C99_RINOCERONTE", "El Rinoceronte", (
    goals(60),
    objective("2 goles en una final ganada.", lambda rs: any_of(rs, lambda r: won_final(r) and r.goals >= 2)),
    objective("2 copas ganadas.", lambda rs: cups_won(rs, 2)),
    leagues("2 ligas ganadas.", 2),
    hat_tricks(5),
    goal_streak(8),
    cup_scorer("Goleador de una copa.", 1),
    objective("3 goles en un partido de copa.",
              lambda rs: any_of(rs, lambda r: r.cup_id is not None and r.goals >= 3)),
    month_titles("Jugador del Mes 3 veces.", 3),
    rivals_scored(25),
), FORWARD)

LOBO = Legend("C99_LOBO", "El Lobo", (
    objective("5 goles en un partido.", lambda rs: best_of(rs, lambda r: r.goals, 5)),
    goals(80),
    leagues("4 ligas ganadas.", 4),
    objective("1 copa ganada.", lambda rs: cups_won(rs, 1)),
    kind_goals(12, "penales convertidos", "PENAL"),
    goal_streak(10),
    hat_tricks(10),
    cup_scorer("Goleador de una copa.", 1),
    objective("30 goles en 60 días.", lambda rs: window_days(rs, 60, goal_sum, 30, counts=scored)),
    kind_goals(10, "goles de cabeza", "CABEZA"),
), FORWARD)
