import type { CoachCard, CoachToRate } from '../domain/coachModels';
import { request } from './httpClient';

export const coachApi = {
  card: (token: string, userId: number) =>
    request<CoachCard>('GET', `/api/v1/coaches/${userId}/card`, { token }),

  toRate: (token: string, contractId: number) =>
    request<CoachToRate[]>('GET', `/api/v1/contracts/${contractId}/coach-rating`, { token }),

  rate: (token: string, contractId: number, stars: number) =>
    request<CoachToRate[]>('POST', `/api/v1/contracts/${contractId}/coach-rating`, {
      token,
      body: { stars },
    }),
};
