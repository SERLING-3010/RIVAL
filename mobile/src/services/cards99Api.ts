import type { Cards99Page } from '../domain/cards99Models';
import { request } from './httpClient';

// Cartas 99 de un jugador: apertura y avance de cada carta.
export const cards99Api = {
  forUser: (token: string, userId: number) =>
    request<Cards99Page>('GET', `/api/v1/users/${userId}/cartas99`, { token }),
};
