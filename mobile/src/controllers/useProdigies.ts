// Prodigios de un jugador (karma y cartas).

import type { ProdigyPage } from '../domain/prodigyModels';
import { prodigyApi } from '../services/prodigyApi';
import type { Loader } from './useLoader';
import { useLoader } from './useLoader';

export function useProdigies(token: string, userId: number): Loader<ProdigyPage> {
  return useLoader(
    () => prodigyApi.forUser(token, userId),
    (page) => page.cards.length === 0,
    'Todavía no hay prodigios.',
    `prodigies|${userId}`,
  );
}
