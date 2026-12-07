// Láminas de leyenda de un jugador.

import type { Legend } from '../domain/legendModels';
import { legendApi } from '../services/legendApi';
import type { Loader } from './useLoader';
import { useLoader } from './useLoader';

export function useLegends(token: string, userId: number): Loader<Legend[]> {
  return useLoader(
    () => legendApi.forUser(token, userId),
    (list) => list.length === 0,
    'Todavía no hay láminas de leyenda.',
    `legends|${userId}`,
  );
}
