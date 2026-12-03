// Asistencias, atajadas y penales atajados del partido: el rival los confirma desde la app.

export type StatKind = 'ASSIST' | 'SAVE' | 'PENALTY_SAVED';
export type StatClaimStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'EXPIRED';

export const STAT_LABEL: Record<StatKind, string> = {
  ASSIST: 'Asistencias',
  SAVE: 'Atajadas',
  PENALTY_SAVED: 'Penales atajados',
};

export interface StatClaim {
  id: number;
  team_id: number;
  user_id: number;
  display_name: string;
  stat: StatKind;
  amount: number;
  status: StatClaimStatus;
  claimed_at: string;
  can_decide: boolean;
}

export const STAT_STATUS_LABEL: Record<StatClaimStatus, string> = {
  PENDING: 'Esperando al rival',
  CONFIRMED: 'Confirmado por el rival',
  REJECTED: 'Rechazado por el rival',
  EXPIRED: 'Sin respuesta en 72 horas: no cuenta',
};
