// Prellenado desde el partido en vivo (Sprint 39): marcador del reporte y goles de la planilla.

import type { LiveMatch } from './liveModels';

/** Marcador del partido en vivo terminado, para prellenar el reporte (cada equipo lo confirma). */
export function suggestedScore(live: LiveMatch | null): { host: number; guest: number } | undefined {
  return live?.phase === 'ENDED' ? { host: live.host_score, guest: live.guest_score } : undefined;
}

/** Goles en vivo de cada jugador del equipo, para prellenar la planilla. Los «sin asignar» no cuentan. */
export function goalsByScorer(live: LiveMatch | null, teamId: number): Record<number, number> {
  const out: Record<number, number> = {};
  for (const g of live?.goals ?? []) {
    if (g.team_id === teamId && g.scorer_id !== null) out[g.scorer_id] = (out[g.scorer_id] ?? 0) + 1;
  }
  return out;
}

export interface LiveTeam {
  id: number;
  name: string;
}

/** Estado inicial de la planilla: quién jugó y sus goles, sacados del partido en vivo. */
export function lineupSeed(suggested: Record<number, number> | undefined): {
  played: number[];
  goals: Record<number, string>;
} {
  const entries = Object.entries(suggested ?? {});
  return {
    played: entries.map(([id]) => Number(id)),
    goals: Object.fromEntries(entries.map(([id, n]) => [Number(id), String(n)])),
  };
}

/** Referencia del gol para reenviarlo sin duplicar: la misma mientras el envío de ese gol no termine bien. */
export function goalRef(refs: Map<string, string>, key: string, make: () => string): string {
  const known = refs.get(key);
  if (known !== undefined) return known;
  const fresh = make();
  refs.set(key, fresh);
  return fresh;
}
