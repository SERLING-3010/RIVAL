// Reglas locales del modo manager. Las monedas RIVAL son virtuales: no se compran ni se venden.

import type { SquadMember, TransferStatus } from './managerModels';
import type { GoalKind } from './goalKinds.ts';
import type { StatsForm } from './matchStats.ts';
import { NO_STATS, validateStats } from './matchStats.ts';

export const TRANSFER_STATUS_LABEL: Record<TransferStatus, string> = {
  PENDING_OWNER: 'Espera al DT del equipo dueño',
  PENDING_PLAYER: 'Espera la respuesta del jugador',
  COMPLETED: 'Traspaso completado',
  REJECTED: 'Rechazada',
  WITHDRAWN: 'Retirada',
  CANCELLED: 'Cancelada',
};

const REASON_LABEL: Record<string, string> = {
  STARTING_BUDGET: 'Presupuesto inicial',
  MATCH_REWARD: 'Premio por partido confirmado',
  TRANSFER_PAID: 'Pago por fichaje',
  TRANSFER_RECEIVED: 'Venta de jugador',
};

export function coinReason(reason: string): string {
  return REASON_LABEL[reason] ?? reason;
}

/** 1250 → "1.250 RC" (monedas RIVAL, enteros). */
export function formatCoins(amount: number): string {
  const sign = amount < 0 ? '−' : '';
  return `${sign}${String(Math.abs(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} RC`;
}

export function parseOffer(
  text: string,
  balance: number,
): { ok: true; amount: number } | { ok: false; error: string } {
  const clean = text.trim().replace(/\./g, '');
  if (!/^\d{1,7}$/.test(clean) || Number(clean) < 1 || Number(clean) > 1_000_000) {
    return { ok: false, error: 'La oferta va de 1 a 1.000.000 monedas RIVAL.' };
  }
  const amount = Number(clean);
  if (amount > balance) return { ok: false, error: `Tu equipo tiene ${formatCoins(balance)}.` };
  return { ok: true, amount };
}

export function canBeListed(member: SquadMember): boolean {
  return member.role === 'PLAYER';
}

export interface LineupPlayer {
  user_id: number;
  goals: number;
  kinds: GoalKind[]; // goles con tipo (Sprint 23)
  assists: number;
  saves: number;
  penalties_saved: number;
  goalkeeper: boolean;
}

export type LineupResult = { ok: true; players: LineupPlayer[] } | { ok: false; error: string };

/** played: ids marcados; goals: texto por jugador. La suma de goles no supera el marcador del equipo. */
export function lineupFromForm(
  played: number[],
  goals: Record<number, string>,
  teamScore: number,
  kinds: Record<number, GoalKind[]> = {},
  stats: Record<number, StatsForm> = {},
  goalkeeper: number | null = null,
): LineupResult {
  if (played.length === 0) return { ok: false, error: 'Marca al menos un jugador que jugó el partido.' };
  const players: LineupPlayer[] = [];
  for (const id of played) {
    const text = (goals[id] ?? '').trim() || '0';
    if (!/^\d{1,3}$/.test(text))
      return { ok: false, error: 'Los goles de cada jugador son un número de 0 a 999.' };
    const marked = kinds[id] ?? [];
    if (marked.length > Number(text))
      return { ok: false, error: 'Marcaste más goles con tipo que goles del jugador.' };
    players.push({ user_id: id, goals: Number(text), kinds: marked, ...NO_STATS, goalkeeper: false });
  }
  if (players.reduce((sum, p) => sum + p.goals, 0) > teamScore) {
    return { ok: false, error: `La suma de goles supera el marcador de tu equipo (${teamScore}).` };
  }
  const keeper = goalkeeper !== null && played.includes(goalkeeper) ? goalkeeper : null;
  const goalsById = Object.fromEntries(players.map((p) => [p.user_id, p.goals]));
  const checked = validateStats(played, stats, goalsById, teamScore, keeper);
  if (!checked.ok) return checked;
  return {
    ok: true,
    players: players.map((p) => ({
      ...p,
      ...(checked.stats[p.user_id] ?? NO_STATS),
      goalkeeper: p.user_id === keeper,
    })),
  };
}
