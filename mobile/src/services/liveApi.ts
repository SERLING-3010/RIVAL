import type { LiveMatch, LiveMode } from '../domain/liveModels';
import type { NextMatch } from '../domain/nextMatchModels';
import { request } from './httpClient';

// Partido en vivo con planillero (Sprint 39). Cada acción devuelve el estado completo.
const base = (contractId: number): string => `/api/v1/contracts/${contractId}/live`;

export const liveApi = {
  get: (token: string, contractId: number) => request<LiveMatch | null>('GET', base(contractId), { token }),

  start: (token: string, contractId: number, mode: LiveMode | null) =>
    request<LiveMatch>('POST', `${base(contractId)}/start`, { token, body: { mode } }),

  halfTime: (token: string, contractId: number) =>
    request<LiveMatch>('POST', `${base(contractId)}/half-time`, { token }),

  secondHalf: (token: string, contractId: number) =>
    request<LiveMatch>('POST', `${base(contractId)}/second-half`, { token }),

  end: (token: string, contractId: number) => request<LiveMatch>('POST', `${base(contractId)}/end`, { token }),

  addGoal: (token: string, contractId: number, teamId: number, scorerId: number | null, kind: string | null,
    clientRef: string) =>
    request<LiveMatch>('POST', `${base(contractId)}/goals`, {
      token,
      body: { team_id: teamId, scorer_id: scorerId, kind, client_ref: clientRef },
    }),

  nextMatch: (token: string) => request<NextMatch | null>('GET', '/api/v1/me/next-match', { token }), // Sprint 40

  removeGoal: (token: string, goalId: number) =>
    request<LiveMatch>('POST', `/api/v1/live-goals/${goalId}/remove`, { token }),
};
