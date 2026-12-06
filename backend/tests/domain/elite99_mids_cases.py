"""Casos de las cartas de medios de la familia 99: el primer contexto cumple y al segundo le falta uno."""

from tests.domain.elite99_case_tools import Case, contracts, cups, leagues_of, short
from tests.domain.elite99_testing import ectx
from tests.domain.legend_helpers import many, rec

DRAW = dict(result="D")
STARS_85, STARS_9 = 4.25, 4.5  # estrellas medias que valen 8,5 y 9 sobre 10
FINAL_ASSIST = dict(cup_final=True, assists=1)
FREE_KICKS = dict(goals=2, kinds={"TIRO_LIBRE": 2})
ONE_FREE_KICK = dict(kinds={"TIRO_LIBRE": 1})
ONE_PENALTY = dict(kinds={"PENAL": 1})
ASSIST_FIVE = dict(assists=5)
NO_ASSIST = dict(assists=0)



AJEDRECISTA_CASES: list[Case] = [
    (1, ectx(many(5, **ASSIST_FIVE)), ectx(short(5, dict(assists=4), **ASSIST_FIVE))),
    (2, ectx(cups(4, 4)), ectx(cups(4, 3))),
    (3, ectx([], league_titles=leagues_of(2)), ectx([], league_titles=leagues_of(1))),
    (4, ectx([], month_titles=2), ectx([], month_titles=1)),
    (5, ectx(many(10, stars_avg=STARS_9)), ectx(short(10, dict(stars_avg=4.4), stars_avg=STARS_9))),
    (6, ectx(many(15)), ectx(short(15, dict(goals=0)))),
    (7, ectx(many(100)), ectx(many(99))),
    (8, ectx(many(60)), ectx(short(60, DRAW))),
    (9, ectx(many(3, **FINAL_ASSIST)), ectx(short(3, NO_ASSIST, **FINAL_ASSIST))),
    (10, ectx(many(12, **DRAW)), ectx(short(12, dict(result="L"), **DRAW))),
]

ARQUITECTO_CASES: list[Case] = [
    (1, ectx(many(3, **FREE_KICKS)), ectx(short(3, dict(goals=1, **ONE_FREE_KICK), **FREE_KICKS))),
    (2, ectx(many(6, **ASSIST_FIVE)), ectx(short(6, dict(assists=4), **ASSIST_FIVE))),
    (3, ectx([], league_titles=leagues_of(3)), ectx([], league_titles=leagues_of(2))),
    (4, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (5, ectx(many(5, **ONE_PENALTY)), ectx(short(5, dict(kinds={}), **ONE_PENALTY))),
    (6, ectx(many(20, stars_avg=STARS_85)), ectx(short(20, dict(stars_avg=4.2), stars_avg=STARS_85))),
    (7, ectx(many(5, assists=1)), ectx(short(5, NO_ASSIST, assists=1))),
    (8, ectx(many(50)), ectx(short(50, DRAW))),
    (9, ectx([rec(cup_final=True, kinds={"OLIMPICO": 1})]), ectx([rec(cup_final=True, kinds={"CABEZA": 1})])),
    (10, ectx(many(80)), ectx(many(79))),
]

_SQUAD = many(30)

COLIBRI_CASES: list[Case] = [
    (1, ectx(many(120)), ectx(many(119))),
    (2, ectx(_SQUAD, team_matches={1: contracts(_SQUAD)}),
     ectx(_SQUAD[:29], team_matches={1: contracts(_SQUAD[:29])})),
    (3, ectx([], league_titles=leagues_of(2)), ectx([], league_titles=leagues_of(1))),
    (4, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (5, ectx(many(25)), ectx(short(25, dict(conceded=1)))),
    (6, ectx(many(5, assists=3)), ectx(short(5, dict(assists=2), assists=3))),
    (7, ectx(many(25, stars_avg=STARS_85)), ectx(short(25, dict(stars_avg=4.2), stars_avg=STARS_85))),
    (8, ectx(many(70)), ectx(short(70, DRAW))),
    (9, ectx(many(15, **DRAW)), ectx(short(15, dict(result="L"), **DRAW))),
    (10, ectx([], month_titles=1), ectx([], month_titles=0)),
]

FRANCOTIRADOR_CASES: list[Case] = [
    (1, ectx(many(8, **ASSIST_FIVE)), ectx(short(8, dict(assists=4), **ASSIST_FIVE))),
    (2, ectx(many(25)), ectx(short(25, dict(goals=0)))),
    (3, ectx(many(3, assists=3)), ectx(short(3, dict(assists=2), assists=3))),
    (4, ectx([], league_titles=leagues_of(2)), ectx([], league_titles=leagues_of(1))),
    (5, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (6, ectx(many(4, **ONE_FREE_KICK)), ectx(short(4, dict(kinds={}), **ONE_FREE_KICK))),
    (7, ectx(many(10, assists=1)), ectx(short(10, NO_ASSIST, assists=1))),
    (8, ectx([], month_titles=2), ectx([], month_titles=1)),
    (9, ectx(many(10, stars_avg=STARS_9)), ectx(short(10, dict(stars_avg=4.4), stars_avg=STARS_9))),
    (10, ectx(many(60)), ectx(short(60, DRAW))),
]

METRONOMO_CASES: list[Case] = [
    (1, ectx(many(7, **ASSIST_FIVE)), ectx(short(7, dict(assists=4), **ASSIST_FIVE))),
    (2, ectx([], league_titles=leagues_of(4)), ectx([], league_titles=leagues_of(3))),
    (3, ectx(cups(2, 2)), ectx(cups(2, 1))),
    (4, ectx(many(20, **DRAW)), ectx(short(20, dict(result="L"), **DRAW))),
    (5, ectx(many(120)), ectx(many(119))),
    (6, ectx(many(30, stars_avg=STARS_85)), ectx(short(30, dict(stars_avg=4.2), stars_avg=STARS_85))),
    (7, ectx(many(2, **FINAL_ASSIST)), ectx(short(2, NO_ASSIST, **FINAL_ASSIST))),
    (8, ectx(many(80)), ectx(short(80, DRAW))),
    (9, ectx(many(25)), ectx(short(25, dict(conceded=1)))),
    (10, ectx([], month_titles=2), ectx([], month_titles=1)),
]
