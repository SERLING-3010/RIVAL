import type { ProdigyPage } from '../domain/prodigyModels';
import { request } from './httpClient';

// Prodigios de un jugador: karma actual y avance de cada carta.
export const prodigyApi = {
  forUser: (token: string, userId: number) =>
    request<ProdigyPage>('GET', `/api/v1/users/${userId}/prodigios`, { token }),
};
