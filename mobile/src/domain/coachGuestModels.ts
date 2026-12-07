// DT invitado (Sprint 37): un equipo trae a un DT libre para un partido. Si el equipo tiene DT, solo su
// DT lo invita (cede ese partido); si no, el capitán. El DT invitado tiene que aceptar.

import type { GuestStatus } from './guestModels.ts';

export interface CoachGuest {
  id: number;
  contract_id: number;
  team: string;
  coach_id: number;
  coach_name: string;
  status: GuestStatus;
  kickoff_at: string;
}

export interface FreeCoach {
  user_id: number;
  display_name: string;
  neighborhood: string;
  city: string;
  media: number;
  tier: string;
  formation: string | null;
  style: string | null;
  matches: number;
}

export const COACH_GUEST_STATUS_LABEL: Record<GuestStatus, string> = {
  INVITED: 'Invitado',
  ACTIVE: 'Dirige este partido',
  DECLINED: 'Rechazó',
  CANCELLED: 'Cancelada',
};

/** La invitación abierta del equipo para este partido (a lo sumo una). */
export const openCoachGuest = (items: CoachGuest[]): CoachGuest | null =>
  items.find((g) => g.status === 'INVITED' || g.status === 'ACTIVE') ?? null;

/** Lo que se lee bajo el nombre del DT libre. */
export function freeCoachLine(c: FreeCoach, styleLabel: (s: string) => string): string {
  const style = c.style ? ` · ${styleLabel(c.style)}` : '';
  const formation = c.formation ? ` · ${c.formation}` : '';
  return `Media ${c.media}${formation}${style} · ${c.matches} partidos · ${c.neighborhood}`;
}
