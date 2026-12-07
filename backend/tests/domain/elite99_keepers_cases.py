"""Casos de las cartas de arqueros de la familia 99: el primer contexto cumple y al segundo le falta uno."""

from tests.domain.elite99_case_tools import Case, cups, leagues_of, short
from tests.domain.elite99_testing import ectx
from tests.domain.legend_helpers import many, rec

FINAL = dict(cup_final=True, cup_champion=True)
DRAW = dict(result="D")
STARS_85, STARS_9 = 4.25, 4.5  # estrellas medias que valen 8,5 y 9 sobre 10

GIGANTE_CASES: list[Case] = [
    (1, ectx(many(30, saves=5)), ectx(short(30, dict(saves=4), saves=5))),
    (2, ectx(many(20)), ectx(short(20, dict(conceded=1)))),
    (3, ectx(many(5)), ectx(short(5, dict(conceded=1)))),
    (4, ectx(many(3, penalties_saved=1)), ectx(short(3, dict(penalties_saved=0), penalties_saved=1))),
    (5, ectx([rec(**FINAL)]), ectx([rec(conceded=1, **FINAL)])),
    (6, ectx([], league_titles=leagues_of(1)), ectx([], league_titles=leagues_of(0))),
    (7, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (8, ectx([rec(saves=10)]), ectx([rec(saves=9)])),
    (9, ectx(many(10, stars_avg=STARS_85)), ectx(short(10, dict(stars_avg=4.2), stars_avg=STARS_85))),
    (10, ectx(many(40)), ectx(short(40, DRAW))),
]

PULPO_CASES: list[Case] = [
    (1, ectx(many(40, saves=5)), ectx(short(40, dict(saves=4), saves=5))),
    (2, ectx(many(25)), ectx(short(25, dict(conceded=1)))),
    (3, ectx([], league_titles=leagues_of(3)), ectx([], league_titles=leagues_of(2))),
    (4, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (5, ectx([rec(assists=1), rec(day=1, rival=2, assists=1)]), ectx([rec(assists=1), rec(day=1, rival=2)])),
    (6, ectx(many(8, **DRAW)), ectx(short(8, dict(result="L"), **DRAW))),
    (7, ectx(many(5, penalties_saved=1)), ectx(short(5, dict(penalties_saved=0), penalties_saved=1))),
    (8, ectx(many(5, stars_avg=STARS_9)), ectx(short(5, dict(stars_avg=4.4), stars_avg=STARS_9))),
    (9, ectx(many(30, **DRAW)), ectx(short(30, dict(result="L"), **DRAW))),
    (10, ectx(many(60)), ectx(many(59))),
]

ANGEL_CASES: list[Case] = [
    (1, ectx([rec(cup_final=True, penalties_saved=1), rec(day=1, rival=2, cup_semi=True, penalties_saved=1),
              rec(day=2, rival=0, cup_final=True, penalties_saved=1)]),
     ectx([rec(cup_final=True, penalties_saved=1), rec(day=1, rival=2, cup_semi=True, penalties_saved=1),
           rec(day=2, rival=0, penalties_saved=1)])),
    (2, ectx(cups(2, 2)), ectx(cups(2, 1))),
    (3, ectx([], league_titles=leagues_of(2)), ectx([], league_titles=leagues_of(1))),
    (4, ectx(many(30)), ectx(short(30, dict(conceded=1)))),
    (5, ectx(many(6)), ectx(short(6, dict(conceded=1)))),
    (6, ectx(many(24, saves=5)), ectx(short(24, dict(saves=4), saves=5))),
    (7, ectx([rec(saves=8, **FINAL)]), ectx([rec(saves=7, **FINAL)])),
    (8, ectx(many(50)), ectx(short(50, DRAW))),
    (9, ectx([], month_titles=1), ectx([], month_titles=0)),
    (10, ectx(many(80)), ectx(many(79))),
]
