"""Entrega de láminas de leyenda (Sprint 42)."""

import pytest

from app.domain import legends, special_cards
from app.domain.errors import DomainError
from app.domain.feat_rules import Progress
from app.domain.legend_rules import LegendContext
from app.services import legend_history, legend_service, showcase_service, special_card_service
from tests.services.test_team_service import new_user


def all_done(monkeypatch):  # type: ignore[no-untyped-def]
    monkeypatch.setattr(legend_history, "context", lambda ctx, user_id: LegendContext([], set(), {}, None))
    monkeypatch.setattr(legends, "progress", lambda c: [(lg, [Progress(1, 1, True) for _o in lg.objectives])
                                                        for lg in legends.ALL])


def codes(ctx, user):  # type: ignore[no-untyped-def]
    return set(special_card_service.owned(ctx, [user.id])[user.id])


def test_awarded_when_all_done(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    views = legend_service.refresh(ctx, user.id, 86, "DEL")
    assert "LEYENDA_FUEGO" in codes(ctx, user)
    fuego = next(v for v in views if v.code == "LEYENDA_FUEGO")
    assert fuego.earned_at is not None and len(fuego.goals) == 10 and fuego.eligible


def test_not_awarded_below_media(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    legend_service.refresh(ctx, user.id, 84, "DEL")
    assert codes(ctx, user) == set()


def test_titan_needs_position(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    views = legend_service.refresh(ctx, user.id, 90, "DEL")
    assert "LEYENDA_TITAN" not in codes(ctx, user) and "LEYENDA_FUEGO" in codes(ctx, user)
    assert not next(v for v in views if v.code == "LEYENDA_TITAN").eligible
    legend_service.refresh(ctx, user.id, 90, "ARQ")
    assert "LEYENDA_TITAN" in codes(ctx, user)


def test_kept_after_media_drop(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    legend_service.refresh(ctx, user.id, 86, "DEL")
    views = legend_service.refresh(ctx, user.id, 70, "DEL")
    assert "LEYENDA_FUEGO" in codes(ctx, user)
    assert next(v for v in views if v.code == "LEYENDA_FUEGO").earned_at is not None


def test_showcase_legend(ctx, monkeypatch):
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    with pytest.raises(DomainError):
        showcase_service.choose(ctx, user, "LEGEND", "LEYENDA_FUEGO")
    legend_service.refresh(ctx, user.id, 86, "DEL")
    shown = showcase_service.choose(ctx, user, "LEGEND", "LEYENDA_FUEGO")
    assert shown is not None and (shown.kind, shown.ref) == ("LEGEND", "LEYENDA_FUEGO")
    with pytest.raises(DomainError):
        showcase_service.choose(ctx, user, "LEGEND", "LEYENDA_NADA")


def test_best_ignores_legend_codes():
    assert special_cards.best({"LEYENDA_FUEGO"}) is None
    assert special_cards.best({"LEYENDA_FUEGO", special_cards.CODES[0]}) == special_cards.CODES[0]


@pytest.mark.parametrize("label", ["Arquero", "Defensa"])
def test_titan_with_stored_position_label(ctx, monkeypatch, label):  # la ficha guarda la etiqueta, no el código
    all_done(monkeypatch)
    user = new_user(ctx, "d@r.test")
    views = legend_service.refresh(ctx, user.id, 90, label)
    assert "LEYENDA_TITAN" in codes(ctx, user)
    assert next(v for v in views if v.code == "LEYENDA_TITAN").eligible
