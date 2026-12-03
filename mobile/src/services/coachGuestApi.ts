import type { CoachGuest, FreeCoach } from '../domain/coachGuestModels';
import { request } from './httpClient';

// DT invitado (Sprint 37).
export const coachGuestApi = {
  freeCoaches: (token: string, sport: string, city: string) =>
    request<FreeCoach[]>('GET', '/api/v1/free-coaches', { token, query: { sport, city } }),

  forContract: (token: string, contractId: number) =>
    request<CoachGuest[]>('GET', `/api/v1/contracts/${contractId}/coach-guests`, { token }),

  invite: (token: string, contractId: number, userId: number) =>
    request<CoachGuest>('POST', `/api/v1/contracts/${contractId}/coach-guests`, {
      token,
      body: { user_id: userId },
    }),

  mine: (token: string) => request<CoachGuest[]>('GET', '/api/v1/me/coach-guest-invites', { token }),

  decide: (token: string, guestId: number, accept: boolean) =>
    request<CoachGuest>('POST', `/api/v1/coach-guests/${guestId}/decision`, { token, body: { accept } }),

  cancel: (token: string, guestId: number) =>
    request<CoachGuest>('POST', `/api/v1/coach-guests/${guestId}/cancel`, { token }),
};
