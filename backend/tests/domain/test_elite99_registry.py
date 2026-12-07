"""Registro de la familia 99: veinte cartas, diez objetivos cada una, sin nombres reales y con posición."""

import unicodedata
from collections import Counter

from app.domain import elite99
from app.domain.legend_rules import Legend
from tests.domain.elite99_testing import ectx
from tests.domain.legend_helpers import many

FORBIDDEN = (
    "Ronaldo", "Messi", "Haaland", "Mbappé", "Neymar", "Courtois", "Neuer", "Casillas", "Ramos", "Van Dijk",
    "Puyol", "Carlos", "Cristiano", "Modrić", "Pirlo", "Kanté", "Bruyne", "Xavi", "Salah", "Nazário", "Lewandowski",
)


def plain(text: str) -> str:
    """Minúsculas y sin acentos, para que «Mbappé» y «Mbappe» cuenten igual."""
    return "".join(c for c in unicodedata.normalize("NFD", text.lower()) if unicodedata.category(c) != "Mn")


def test_twenty_cards_ten_goals_each() -> None:
    assert len(elite99.ALL) == 20
    assert len(set(elite99.CODES)) == 20
    assert all(len(card.objectives) == 10 for card in elite99.ALL)


def test_codes_fit_special_card() -> None:
    assert all(len(code) <= 20 for code in elite99.CODES)
    assert all(code.startswith("C99_") for code in elite99.CODES)


def test_position_counts() -> None:
    assert Counter(elite99.POSITION.values()) == {"GK": 3, "DEF": 4, "MID": 5, "FWD": 8}
    assert list(elite99.POSITION.values()) == ["GK"] * 3 + ["DEF"] * 4 + ["MID"] * 5 + ["FWD"] * 8


def test_cards_follow_the_design_order() -> None:
    assert elite99.CODES[:3] == ("C99_GIGANTE", "C99_PULPO", "C99_ANGEL")
    assert elite99.CODES[7:12] == (
        "C99_AJEDRECISTA", "C99_ARQUITECTO", "C99_COLIBRI", "C99_FRANCOTIRADOR", "C99_METRONOMO",
    )
    assert elite99.CODES[-1] == "C99_LOBO"


def test_no_real_names() -> None:
    texts = [t for card in elite99.ALL for t in (card.title, *(o.title for o in card.objectives))]
    assert not [(t, name) for t in texts for name in FORBIDDEN if plain(name) in plain(t)]


def test_progress_covers_every_card_in_order() -> None:
    result = elite99.progress(ectx(many(5)))
    assert [card.code for card, _ in result] == list(elite99.CODES)
    assert all(len(steps) == 10 for _, steps in result)


def test_progress_reports_reached_objectives() -> None:
    cards: dict[str, tuple[Legend, list[bool]]] = {
        card.code: (card, [p.reached for p in steps]) for card, steps in elite99.progress(ectx([], month_titles=3))
    }
    assert cards["C99_CABRA"][1][9] is True
    assert cards["C99_CABRA"][1][0] is False
