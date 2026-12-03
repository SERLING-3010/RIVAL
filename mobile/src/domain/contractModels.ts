// Contrato del partido (Sprint 3) y resultado (Sprint 4): versiones inmutables, firmas y marcador.

import type { PlaceKind, RefereeMode } from './matchModels';
import type { TeamSummary } from './models';
import type { Booking } from './venueModels';

export type ContractStatus = 'NEGOTIATING' | 'SIGNED' | 'CANCELLED';
export type CostSplit = 'HALF' | 'HOST' | 'GUEST';
export type Side = 'HOST' | 'GUEST';

export interface ContractTerms {
  kickoff_at: string;
  duration_minutes: number;
  referee_mode: Exclude<RefereeMode, 'EITHER'>;
  place_kind: PlaceKind;
  place_note: string | null;
  host_kit_color: string;
  guest_kit_color: string;
  substitutions: number | null;
  field_cost_split: CostSplit;
  referee_cost_split: CostSplit;
  cancellation_notice_hours: number;
  foul_caller_note: string | null;
  extra_rules: string | null;
  players_per_side?: number | null; // Sprint 35: null = el de la modalidad
}

export interface ContractVersion {
  version: number;
  terms: ContractTerms;
  proposed_by_side: Side | null;
  note: string | null;
  created_at: string;
  signed_by: Side[];
}

export type ResultStatus = 'PENDING' | 'CONFIRMED' | 'DISPUTED';

export interface ResultReport {
  side: Side;
  host_score: number;
  guest_score: number;
  reported_at: string;
}

export interface MatchResult {
  status: ResultStatus;
  host_score: number | null;
  guest_score: number | null;
  reports: ResultReport[];
  by_referee: boolean;
}

export interface Contract {
  id: number;
  request_id: number | null;
  league_id: number | null;
  host: TeamSummary;
  guest: TeamSummary;
  status: ContractStatus;
  my_side: Side;
  is_admin: boolean;
  is_staff: boolean; // DT o capitán: convocatoria, alineación, planilla y resultado (Sprint 21)
  current: ContractVersion;
  signed: ContractVersion | null;
  versions: ContractVersion[];
  cancel_reason: string | null;
  result: MatchResult | null;
  booking: Booking | null;
  ready_to_play: boolean;
  referee: {
    assignment_id: number;
    referee_id: number;
    display_name: string;
    status: 'PENDING' | 'ACCEPTED';
  } | null;
  coaches?: CoachOfDay[]; // Sprint 37: el DT de cada equipo en este partido
}

export interface CoachOfDay {
  side: Side;
  user_id: number;
  display_name: string;
  guest: boolean; // DT invitado para este partido
}

/** «DT de Águilas: Profe Ruiz (DT invitado)». */
export function coachLines(c: Pick<Contract, 'host' | 'guest' | 'coaches'>): string[] {
  return (c.coaches ?? []).map((k) => {
    const team = k.side === 'HOST' ? c.host.name : c.guest.name;
    return `DT de ${team}: ${k.display_name}${k.guest ? ' (DT invitado)' : ''}`;
  });
}

export interface ContractSummary {
  id: number;
  host: TeamSummary;
  guest: TeamSummary;
  status: ContractStatus;
  kickoff_at: string;
  my_side: Side;
  awaiting_my_signature: boolean;
  result_status: ResultStatus | null;
  host_score: number | null;
  guest_score: number | null;
}
