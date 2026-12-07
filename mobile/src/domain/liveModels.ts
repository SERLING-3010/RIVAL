// Partido en vivo con planillero (Sprint 39). El reloj se calcula en el teléfono desde las horas del servidor,
// corregidas con `server_now`, para que dos teléfonos con distinta hora marquen lo mismo.

export type LiveMode = 'HALVES_45' | 'HALVES_25' | 'FREE';
export type LivePhase = 'FIRST_HALF' | 'HALF_TIME' | 'SECOND_HALF' | 'ENDED';

export interface LiveGoal {
  id: number;
  team_id: number;
  scorer_id: number | null;
  scorer_name: string | null;
  kind: string | null;
  period: number;
  minute: number;
  added: number;
  can_remove: boolean;
}

export interface EligiblePlayer {
  user_id: number;
  display_name: string;
}

export interface LiveMatch {
  contract_id: number;
  mode: LiveMode;
  phase: LivePhase;
  half_minutes: number | null;
  first_half_start: string;
  first_half_end: string | null;
  second_half_start: string | null;
  ended_at: string | null;
  auto_ended: boolean;
  started_by_name: string;
  host_score: number;
  guest_score: number;
  goals: LiveGoal[];
  can_control: boolean;
  can_score_for: number[];
  eligible: Record<string, EligiblePlayer[]>;
  first_seconds: number | null;
  second_seconds: number | null;
  total_seconds: number | null;
  server_now: string;
}

export interface LiveClock {
  label: string;
  period: string;
  overtime: boolean;
}

export const LIVE_MODE_LABEL: Record<LiveMode, string> = {
  HALVES_25: '2 × 25 min',
  HALVES_45: '2 × 45 min',
  FREE: 'Libre',
};

const PERIOD: Record<LivePhase, string> = {
  FIRST_HALF: '1.er tiempo',
  HALF_TIME: 'Entretiempo',
  SECOND_HALF: '2.º tiempo',
  ENDED: 'Terminado',
};

const ms = (iso: string): number => new Date(iso).getTime();
const two = (n: number): string => String(n).padStart(2, '0');
const mmss = (seconds: number): string => `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;

function periodClock(seconds: number, half: number | null, offset: number): { label: string; overtime: boolean } {
  if (half === null || seconds < half * 60) {
    return { label: mmss(offset * 60 + seconds), overtime: false };
  }
  const extra = seconds - half * 60;
  return { label: `${mmss((offset + half) * 60)} +${Math.floor(extra / 60)}:${two(extra % 60)}`, overtime: true };
}

/** Reloj del partido en `deviceNow` (ms del teléfono), sabiendo que la respuesta llegó en `receivedAt`. */
export function clockAt(live: LiveMatch, deviceNow: number, receivedAt: number): LiveClock {
  const serverNow = ms(live.server_now) + (deviceNow - receivedAt);
  const half = live.half_minutes;
  const since = (iso: string, until: number): number => Math.max(0, Math.floor((until - ms(iso)) / 1000));
  let clock: { label: string; overtime: boolean };
  if (live.phase === 'ENDED') {
    clock = { label: mmss(live.total_seconds ?? 0), overtime: false };
  } else if (live.phase === 'SECOND_HALF' && live.second_half_start !== null) {
    const firstMinutes = live.first_half_end ? Math.floor((ms(live.first_half_end) - ms(live.first_half_start)) / 60000) : 0;
    clock = periodClock(since(live.second_half_start, serverNow), half, half ?? firstMinutes); // libre: sigue la cuenta
  } else {
    const until = live.first_half_end !== null ? ms(live.first_half_end) : serverNow;
    clock = periodClock(since(live.first_half_start, until), half, 0);
  }
  return { ...clock, period: PERIOD[live.phase] };
}

export function goalLabel(goal: Pick<LiveGoal, 'minute' | 'added'>): string {
  return goal.added > 0 ? `${goal.minute}+${goal.added}'` : `${goal.minute}'`;
}

export function durationLabel(seconds: number | null): string {
  return seconds === null ? '—' : `${Math.round(seconds / 60)} min`;
}

export type PillTone = 'idle' | 'live' | 'done';

/** Píldora de la esquina del partido: «En vivo» para iniciar, el minuto mientras corre, «Terminado» al final. */
export function livePill(live: LiveMatch | null, canStart: boolean): { text: string; tone: PillTone } | null {
  if (live === null) {
    return canStart ? { text: 'En vivo', tone: 'idle' } : null;
  }
  if (live.phase === 'ENDED') {
    return { text: 'Terminado', tone: 'done' };
  }
  const clock = clockAt(live, 0, 0);
  const minute = Number(clock.label.split(':')[0]);
  return { text: clock.overtime ? `● En vivo ${minute}+'` : `● En vivo ${minute + 1}'`, tone: 'live' };
}

/** Modo sugerido al iniciar: 2 × 25 en fútbol de hasta 7 por lado («F5», «F7»), 2 × 45 en lo demás. */
export function defaultLiveMode(modalityCode: string): LiveMode {
  const players = Number(/\d+/.exec(modalityCode)?.[0] ?? NaN);
  return players <= 7 ? 'HALVES_25' : 'HALVES_45';
}

