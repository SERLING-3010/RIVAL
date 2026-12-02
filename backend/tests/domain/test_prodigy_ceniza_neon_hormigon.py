"""Prodigios Ceniza, Neón y Hormigón: cada desafío se cumple con lo justo y falla si falta un elemento."""

import pytest

from app.domain.prodigy_ceniza import CENIZA
from app.domain.prodigy_hormigon import HORMIGON
from app.domain.prodigy_neon import NEON
from app.domain.prodigy_rules import ProdigyContext
from tests.domain.legend_helpers import many, rec
from tests.domain.prodigy_ceniza_cases import CENIZA_CASES
from tests.domain.prodigy_helpers import pctx, pmeasure
from tests.domain.prodigy_neon_hormigon_cases import HORMIGON_CASES, NEON_CASES, light_month


@pytest.mark.parametrize(("n", "ok", "bad"), CENIZA_CASES, ids=[f"ceniza_{c[0]}" for c in CENIZA_CASES])
def test_ceniza(n: int, ok: ProdigyContext, bad: ProdigyContext) -> None:
    assert pmeasure(CENIZA, n, ok).reached
    assert not pmeasure(CENIZA, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), NEON_CASES, ids=[f"neon_{c[0]}" for c in NEON_CASES])
def test_neon(n: int, ok: ProdigyContext, bad: ProdigyContext) -> None:
    assert pmeasure(NEON, n, ok).reached
    assert not pmeasure(NEON, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), HORMIGON_CASES, ids=[f"hormigon_{c[0]}" for c in HORMIGON_CASES])
def test_hormigon(n: int, ok: ProdigyContext, bad: ProdigyContext) -> None:
    assert pmeasure(HORMIGON, n, ok).reached
    assert not pmeasure(HORMIGON, n, bad).reached


def test_single_friendly_rival_completes_no_streak_or_window() -> None:
    """Racha (Invencible) y ventana (Mes de luces, Fraguado) contra un solo rival amigo: no se cumplen."""
    assert not pmeasure(NEON, 8, pctx(many(25, rivals=1))).reached
    assert pmeasure(NEON, 4, pctx(light_month(20))).reached
    assert not pmeasure(NEON, 4, pctx([rec(day=d, rival=1, kinds=r.kinds) for d, r in zip((0, 15, 20),
                                                                                         light_month(20))])).reached
    assert not pmeasure(HORMIGON, 8, pctx([rec(day=6 * i, rival=1, conceded=1) for i in range(16)])).reached
    records = many(40, rivals=1)
    assert not pmeasure(CENIZA, 11, pctx(records, team_matches={1: [r.contract_id for r in records]})).reached
