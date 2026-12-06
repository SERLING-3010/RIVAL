"""La vitrina acepta cartas 99 solo si se ganaron."""

import pytest

from app.domain import elite99
from app.domain.errors import DomainError
from app.services import showcase_service, special_card_service
from tests.services.test_team_service import new_user


def test_showcase_c99_needs_the_card(ctx):
    user = new_user(ctx, "d@r.test")
    code = elite99.CODES[0]
    with pytest.raises(DomainError) as err:
        showcase_service.choose(ctx, user, "C99", code)
    assert err.value.code == "CARD_NOT_OWNED"
    special_card_service.award(ctx, user.id, [code])
    shown = showcase_service.choose(ctx, user, "C99", code)
    assert shown is not None and (shown.kind, shown.ref) == ("C99", code)
    with pytest.raises(DomainError):
        showcase_service.choose(ctx, user, "C99", "C99_NADA")
