// Cartas 99 de un jugador (apertura y objetivos).

import type { Cards99Page } from '../domain/cards99Models';
import { cards99Api } from '../services/cards99Api';
import type { Loader } from './useLoader';
import { useLoader } from './useLoader';

export function useCards99(token: string, userId: number): Loader<Cards99Page> {
  return useLoader(
    () => cards99Api.forUser(token, userId),
    (page) => page.cards.length === 0,
    'Todavía no hay cartas 99.',
    `cards99|${userId}`,
  );
}
