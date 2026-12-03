import type { Guest } from '../domain/guestModels';
import { request } from './httpClient';

export const guestApi = {
  forContract: (token: string, contractId: number) =>
    request<Guest[]>('GET', `/api/v1/contracts/${contractId}/guests`, { token }),

  invite: (token: string, contractId: number, userId: number) =>
    request<Guest>('POST', `/api/v1/contracts/${contractId}/guests`, { token, body: { user_id: userId } }),

  mine: (token: string) => request<Guest[]>('GET', '/api/v1/me/guest-invites', { token }),

  decide: (token: string, guestId: number, accept: boolean) =>
    request<Guest>('POST', `/api/v1/guests/${guestId}/decision`, { token, body: { accept } }),

  cancel: (token: string, guestId: number) =>
    request<Guest>('POST', `/api/v1/guests/${guestId}/cancel`, { token }),
};
