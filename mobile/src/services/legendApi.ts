import type { Legend } from '../domain/legendModels';
import { request } from './httpClient';

// Láminas de leyenda de un jugador, con el avance de sus objetivos.
export const legendApi = {
  forUser: (token: string, userId: number) =>
    request<Legend[]>('GET', `/api/v1/users/${userId}/leyendas`, { token }),
};
