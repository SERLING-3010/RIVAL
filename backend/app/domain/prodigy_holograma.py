"""Prodigio Holograma (media 97): dominar el partido como si lo vieras en pantalla. Sus 15 desafíos, en orden."""

from app.domain.feat_rules import Progress, flag
from app.domain.legend_counts import count_where
from app.domain.legend_record import LegendRecord, in_last
from app.domain.legend_rules import (
    Legend, LegendContext, Objective, Pred, any_of, distinct, early, my_goals, objective, rating_at_least, streak_where,
)
from app.domain.prodigy_helpers import both_halves, cards, not_lost, scored, won
from app.domain.prodigy_rules import ProdigyContext


def _connected(ctx: LegendContext) -> Progress:
    """Partidos confirmados de su planilla con su check-in (3 rivales distintos como mínimo)."""
    checked = ctx.checked_in if isinstance(ctx, ProdigyContext) else frozenset()
    return count_where(ctx.records, lambda r: r.contract_id in checked, 50)


REPLAY, REPLAY_SPAN = 3, 1  # partidos con gol en el mismo minuto, ± minutos (Repetición)
EDGE = 10  # primeros y últimos minutos (Principio y final)
GLITCH_DEFICIT = 2  # goles que remonta en el segundo tiempo


def _near(minute: int) -> Pred:
    return lambda r: any(abs(e.minute - minute) <= REPLAY_SPAN for e in my_goals(r))


def _replay(records: list[LegendRecord]) -> Progress:
    """Gol mío en el mismo minuto (±1) en 3 partidos distintos, con rivales distintos."""
    minutes = {e.minute for r in records for e in my_goals(r)}
    found = [count_where(records, _near(m), REPLAY) for m in minutes]
    return max(found, key=lambda p: (p.reached, p.current), default=Progress(0, REPLAY, False))


def _two_screens(r: LegendRecord) -> bool:
    """Hat-trick con goles míos en los dos tiempos; el segundo tiempo exige descanso marcado."""
    return r.half_time is not None and len(my_goals(r)) >= 3 and both_halves(r)


def _start_and_end(r: LegendRecord) -> bool:
    mine = my_goals(r)
    return any(early(e, EDGE + 1) for e in mine) and any(in_last(e, r, EDGE) for e in mine)


def _teams_in_a_month(records: list[LegendRecord]) -> Progress:
    """Gol con 3 equipos distintos en el mismo mes calendario."""
    teams: dict[tuple[int, int], set[int]] = {}
    for r in records:
        if scored(r):
            teams.setdefault((r.played_at.year, r.played_at.month), set()).add(r.team_id)
    got = max((len(t) for t in teams.values()), default=0)
    return Progress(min(got, 3), 3, got >= 3)


def _mirror(records: list[LegendRecord]) -> Progress:
    """Dos enfrentamientos seguidos contra el mismo rival, ambos ganados con el mismo marcador."""
    last: dict[int, LegendRecord] = {}
    hit = False
    for r in records:
        before = last.get(r.opponent_id)
        hit = hit or (before is not None and won(before) and won(r)
                      and (before.scored, before.conceded) == (r.scored, r.conceded))
        last[r.opponent_id] = r
    return flag(hit)


def _glitch(r: LegendRecord) -> bool:
    """Victoria tras ir perdiendo por 2 en algún momento del segundo tiempo (con descanso marcado)."""
    if not won(r) or r.half_time is None:
        return False
    diff, behind = 0, False
    for e in r.timeline or ():
        behind = behind or (e.period == 2 and diff <= -GLITCH_DEFICIT)
        diff += 1 if e.mine_team else -1
        behind = behind or (e.period == 2 and diff <= -GLITCH_DEFICIT)
    return behind


def _cup_projection(ctx: LegendContext) -> Progress:
    """Copa ganada con gol mío en cada ronda que jugó su equipo (`cup_rounds`), final incluida; sin dato, no."""
    rounds_of = ctx.cup_rounds if isinstance(ctx, ProdigyContext) else {}
    cups: dict[tuple[int, int], list[LegendRecord]] = {}
    for r in ctx.records:
        if r.cup_champion and r.cup_id is not None:
            cups.setdefault((r.team_id, r.cup_id), []).append(r)

    def every_round(key: tuple[int, int], played: list[LegendRecord]) -> bool:
        rounds = rounds_of.get(key, frozenset())
        if not rounds or not any(r.cup_final and r.cup_round == max(rounds) for r in played):
            return False
        return all(any(scored(r) for r in played if r.cup_round == n) for n in rounds)
    return flag(any(every_round(key, played) for key, played in cups.items()))


HOLOGRAMA = Legend("PRODIGIO_HOLOGRAMA", "Holograma", (
    objective("Señal en vivo. 30 partidos con registro en vivo válido.",
              lambda rs: count_where(rs, lambda r: r.timeline is not None, 30)),
    objective("Alta definición. Valoración de 9 o más en 12 partidos seguidos.",
              lambda rs: streak_where(rs, rating_at_least(9.0), 12)),
    objective("Repetición. Gol en el mismo minuto (±1) en 3 partidos distintos.", _replay, live=True),
    objective("Dos pantallas. Hat-trick con goles en los dos tiempos.",
              lambda rs: any_of(rs, _two_screens), live=True),
    objective("Principio y final. Gol en los primeros 10 y en los últimos 10 minutos del mismo partido, 3 veces.",
              lambda rs: count_where(rs, _start_and_end, 3), live=True),
    objective("Doble identidad. Marca con 3 equipos distintos en el mismo mes.", _teams_in_a_month),
    objective("Espejo. Gánale dos veces seguidas al mismo rival con el mismo marcador.", _mirror),
    objective("Glitch. Remonta 2 goles en el segundo tiempo, 3 veces.",
              lambda rs: count_where(rs, _glitch, 3), live=True),
    Objective("Conexión estable. 50 partidos con check-in.", False, _connected),
    Objective("Proyección de copa. Gol en todas las rondas de una copa que tu equipo gana.", False, _cup_projection),
    cards("Carga completa. 6 cartas de evento de tipos distintos.", lambda c: len(c.event_codes), 6),
    objective("Mapa de calor. Gol contra 30 rivales distintos.",
              lambda rs: distinct(rs, scored, lambda r: r.opponent_id, 30)),
    cards("Constructo. 5 láminas de leyenda ganadas.", lambda c: len(c.legends_owned), 5),
    cards("Render perfecto. «Jugador del Mes» y «Once del Año» en el mismo año.",
          lambda c: int(bool(c.jm_years & c.once_years)), 1),
    objective("Transmisión continua. 30 partidos seguidos sin perder.", lambda rs: streak_where(rs, not_lost, 30)),
))
