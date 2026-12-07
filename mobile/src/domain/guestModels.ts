// Refuerzos (Sprint 32): un agente libre juega un partido con un equipo sin unirse a él.

export type GuestStatus = 'INVITED' | 'ACTIVE' | 'DECLINED' | 'CANCELLED';

export interface Guest {
  id: number;
  contract_id: number;
  team: string;
  user_id: number;
  player_name: string;
  status: GuestStatus;
  kickoff_at: string;
}

export const GUEST_STATUS_LABEL: Record<GuestStatus, string> = {
  INVITED: 'Invitado',
  ACTIVE: 'Juega este partido',
  DECLINED: 'Rechazó',
  CANCELLED: 'Cancelada',
};

export const MAX_GUESTS = 3;

/** Abiertas: invitadas o aceptadas. */
export const openGuests = (guests: Guest[]): Guest[] =>
  guests.filter((g) => g.status === 'INVITED' || g.status === 'ACTIVE');

/** Ya invitados o jugando: no se muestran como disponibles para invitar. */
export function invitedIds(guests: Guest[]): Set<number> {
  return new Set(openGuests(guests).map((g) => g.user_id));
}
