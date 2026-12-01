// Próximo partido para la tarjeta de Inicio (Sprint 40): el que se está jugando en vivo o el más cercano.

import type { LivePhase } from './liveModels';
import type { TeamSummary } from './models';

export interface NextMatch {
  contract_id: number;
  host: TeamSummary;
  guest: TeamSummary;
  my_team_id: number;
  kickoff_at: string;
  place_note: string | null;
  live_phase: Exclude<LivePhase, 'ENDED'> | null;
}

export function nextMatchHeading(match: NextMatch): string {
  return match.live_phase === null ? 'Próximo partido' : 'En vivo ahora';
}

/** «F5» → «Fútbol 5»; otras modalidades se muestran como vienen. */
export function modalityLabel(code: string): string {
  const players = /^F(\d+)$/.exec(code)?.[1];
  return players ? `Fútbol ${players}` : code;
}
