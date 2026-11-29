// Carta del DT y calificación al DT (Sprint 33).

import { useCallback } from 'react';

import type { CoachCard, CoachToRate } from '../domain/coachModels';
import { coachApi } from '../services/coachApi';
import type { Action } from './useAction';
import { useAction } from './useAction';
import type { Loader } from './useLoader';
import { useLoader } from './useLoader';

export function useCoachCard(token: string, userId: number): Loader<CoachCard> {
  return useLoader(
    () => coachApi.card(token, userId),
    () => false,
    '',
    `coach-card|${userId}`,
  );
}

export interface CoachRatingController extends Loader<CoachToRate[]> {
  action: Action;
  handleRate: (stars: number) => Promise<void>;
}

export function useCoachRating(token: string, contractId: number): CoachRatingController {
  const action = useAction();
  const loader = useLoader(
    () => coachApi.toRate(token, contractId),
    (items) => items.length === 0,
    'Ya calificaste a tu DT en este partido (o se cerró el plazo de 48 horas).',
    `coach-rating|${contractId}`,
  );
  const { handleReload } = loader;
  const handleRate = useCallback(
    (stars: number) =>
      action.run(
        () => coachApi.rate(token, contractId, stars),
        'Calificación guardada. Gracias.',
        handleReload,
      ),
    [action, contractId, handleReload, token],
  );
  return { ...loader, action, handleRate };
}
