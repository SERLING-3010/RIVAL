"""Reglas de los atributos (Sprint 30)."""

import random

import pytest

from app.domain.attribute_rules import (FIELD_CODES, GK_CODES, Attribute, assign, codes, kind, level_factor,
                                        match_deltas, media, start, step, validate_stars)
from app.domain.errors import DomainError


def test_position_text_maps_to_a_kind():
    assert [kind(p) for p in ("Arquero", "Portero", "Defensa central", "Lateral", "Delantero", "Volante", None)] == \
        ["GK", "GK", "DEF", "DEF", "FWD", "MID", "MID"]
    assert codes("GK") == GK_CODES and codes("FWD") == FIELD_CODES


def test_progress_moves_slowly_and_at_most_one_point():
    a = Attribute("SPD", 54, 30.0)
    assert step(a, 12, False) == Attribute("SPD", 54, 42.0)  # el ejemplo: victoria y 4 estrellas
    assert step(a, -10, False) == Attribute("SPD", 54, 20.0)
    assert step(Attribute("SPD", 54, 95.0), 12, False) == Attribute("SPD", 55, 7.0)
    assert step(Attribute("SPD", 54, 5.0), -10, False) == Attribute("SPD", 53, 95.0)
    assert step(Attribute("SPD", 80, 0.0), 20, False, 74).progress == 20.0  # media bajo 75: completo
    assert step(Attribute("SPD", 80, 0.0), 20, False, 75).progress == 10.0  # desde 75 la mitad
    assert step(Attribute("SPD", 80, 0.0), 20, False, 85).progress == 5.0  # desde 85 un cuarto
    assert step(Attribute("SPD", 80, 0.0), -20, False, 85) == Attribute("SPD", 79, 80.0)  # lo perdido, completo
    assert step(Attribute("SPD", 50, 0.0), 20, True) == Attribute("SPD", 50, 60.0)  # calibración × 3
    assert step(Attribute("SPD", 99, 90.0), 20, False).value == 99


def test_high_media_slows_the_climb():
    assert [level_factor(m) for m in (50, 74, 75, 84, 85, 99)] == [1.0, 1.0, 0.5, 0.5, 0.25, 0.25]


def test_match_deltas_mix_result_and_stars():
    assert match_deltas("W", [5, 4, 3, 2, 1, 3]) == [20, 12, 4, -4, -12, 4]
    assert match_deltas("L", None) == [-2] * 6 and match_deltas("D", None) == [1] * 6


def test_media_is_weighted_by_position():
    attrs = [Attribute(c, v, 0.0) for c, v in zip(FIELD_CODES, (82, 79, 74, 80, 41, 70), strict=True)]
    assert media("FWD", attrs) == 76  # 16,4 + 23,7 + 11,1 + 16 + 2,05 + 7 = 76,25
    assert media("MID", start("MID")) == 50


def test_stars_are_six_from_one_to_five():
    validate_stars([1, 2, 3, 4, 5, 3])
    for bad in ([3] * 5, [0, 3, 3, 3, 3, 3], [3, 3, 3, 3, 3, 6]):
        with pytest.raises(DomainError):
            validate_stars(bad)


def test_draw_assigns_everyone_once_and_never_self():
    for n in range(2, 12):
        pairs = assign(list(range(1, n + 1)), random.Random(n))
        assert sorted(pairs) == list(range(1, n + 1)) and sorted(pairs.values()) == list(range(1, n + 1))
        assert all(rater != rated for rater, rated in pairs.items())
    assert assign([7], random.Random(1)) == {}
