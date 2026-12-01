"""«El equipo de mayor nivel de tu ciudad» para las láminas de leyenda (Sprint 42).

El rival cuenta como el de mayor nivel si, antes del partido, su nivel era mayor o igual que el último nivel
registrado de cada otro equipo activo de la ciudad: el `after` de su partido confirmado más reciente anterior
a este (1500 si nunca jugó). Si ese partido no tiene nivel (p. ej., anterior a los niveles), el nivel de ese
equipo es desconocido y el rival no cuenta como el de mayor nivel. Sin niveles del partido, es falso.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import or_, select

from app.domain.glicko2 import Rating
from app.domain.result_rules import ResultStatus
from app.persistence.models_contracts import MatchContract
from app.persistence.models_match_rating import MatchRating
from app.persistence.models_results import MatchResult
from app.persistence.models_teams import Team
from app.services.context import ServiceContext

START = Rating().rating
Moment = tuple[datetime, int]  # (confirmado, id del resultado): el orden de los partidos


@dataclass(frozen=True)
class CityCheck:
    contract_id: int
    city_key: str
    opponent_id: int
    opp_before: float | None
    at: Moment


def _history(ctx: ServiceContext, team_ids: list[int]) -> dict[int, list[tuple[Moment, float | None]]]:
    """Por equipo, (momento, nivel después o None sin nivel) de cada partido confirmado, en orden."""
    rows = ctx.db.execute(select(MatchContract, MatchResult, MatchRating)
                          .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .outerjoin(MatchRating, MatchRating.contract_id == MatchContract.id)
                          .where(or_(MatchContract.host_team_id.in_(team_ids),
                                     MatchContract.guest_team_id.in_(team_ids)),
                                 MatchResult.status == ResultStatus.CONFIRMED)
                          .order_by(MatchResult.confirmed_at, MatchResult.id)).all()
    out: dict[int, list[tuple[Moment, float | None]]] = {}
    for contract, result, rating in rows:
        if result.confirmed_at is None:
            continue
        moment = (result.confirmed_at, result.id)
        out.setdefault(contract.host_team_id, []).append((moment, rating.host_after if rating else None))
        out.setdefault(contract.guest_team_id, []).append((moment, rating.guest_after if rating else None))
    return out


def _latest(history: list[tuple[Moment, float | None]], before: Moment) -> float | None:
    """Último nivel antes de `before`: 1500 si no jugó, None si su último partido no tiene nivel."""
    level: float | None = START
    for moment, after in history:
        if moment >= before:
            break
        level = after
    return level


def top_flags(ctx: ServiceContext, checks: list[CityCheck]) -> dict[int, bool]:
    keys = {c.city_key for c in checks if c.opp_before is not None}
    if not keys:
        return {c.contract_id: False for c in checks}
    teams = ctx.db.execute(select(Team.id, Team.city_key).where(Team.city_key.in_(keys), Team.status == "ACTIVE")).all()
    history = _history(ctx, [t for t, _k in teams])
    out = {}
    for c in checks:
        others = [t for t, key in teams if key == c.city_key and t != c.opponent_id]
        levels = [_latest(history.get(t, []), c.at) for t in others]
        out[c.contract_id] = c.opp_before is not None and all(
            level is not None and c.opp_before >= level for level in levels)
    return out
