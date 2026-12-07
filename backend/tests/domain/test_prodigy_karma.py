"""Karma Héroe/Villano de las cartas Prodigio."""

from app.domain.prodigy_karma import KarmaMatch, karma


def match(**over) -> KarmaMatch:
    base = dict(checked_in=False, stars_avg=None, as_guest=False, attended_callup=False, margin=0,
                comeback=False, stoppage_goal=False, hat_trick=False, beat_again=False)
    return KarmaMatch(**{**base, **over})


def test_hero_points():
    k = karma([match(checked_in=True, stars_avg=4.0, as_guest=True, attended_callup=True)], 0)
    assert (k.hero, k.villain, k.side) == (4, 0, "HEROE")
    assert karma([match(stars_avg=3.9)], 0).hero == 0


def test_villain_points():
    k = karma([match(margin=4, comeback=True, stoppage_goal=True, hat_trick=True, beat_again=True)], 0)
    assert (k.hero, k.villain, k.side) == (0, 5, "VILLANO")
    assert karma([match(margin=3)], 0).villain == 0


def test_tie_is_hero():
    k = karma([match(checked_in=True, comeback=True)], 0)
    assert (k.hero, k.villain, k.side) == (1, 1, "HEROE")


def test_no_matches_is_hero():
    assert karma([], 0).side == "HEROE"


def test_only_last_30():
    old = [match(margin=5)] * 10
    recent = [match(checked_in=True)] * 30
    k = karma(old + recent, 0)
    assert (k.hero, k.villain) == (30, 0)


def test_sanction_minus_five():
    k = karma([match(checked_in=True)] * 6, 1)
    assert (k.hero, k.villain, k.side) == (1, 0, "HEROE")
    assert karma([match(margin=5)], 1).side == "VILLANO"


def test_old_sanction_ignored():
    # El servicio solo cuenta las sanciones de la ventana: con 0 no se resta nada.
    assert karma([match(checked_in=True)], 0).hero == 1


def test_callup_needs_attendance():
    assert karma([match(attended_callup=False)], 0).hero == 0
    assert karma([match(attended_callup=True)], 0).hero == 1
