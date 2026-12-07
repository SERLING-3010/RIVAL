import type { StatClaim, StatClaimStatus } from '../domain/statClaims';
import { request } from './httpClient';

// Asistencias y atajadas del partido y la decisión del rival.
export const statClaimApi = {
  list: (token: string, contractId: number) =>
    request<StatClaim[]>('GET', `/api/v1/contracts/${contractId}/stat-claims`, { token }),

  decide: (token: string, claimId: number, accept: boolean) =>
    request<{ status: StatClaimStatus }>('POST', `/api/v1/stat-claims/${claimId}/decision`, {
      token,
      body: { accept },
    }),
};
