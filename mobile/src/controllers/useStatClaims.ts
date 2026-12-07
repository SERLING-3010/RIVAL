// Asistencias y atajadas del partido: la lista y la decisión del DT o capitán rival.

import { useCallback } from 'react';

import type { StatClaim } from '../domain/statClaims';
import { statClaimApi } from '../services/statClaimApi';
import type { Action } from './useAction';
import { useAction } from './useAction';
import type { Loader } from './useLoader';
import { useLoader } from './useLoader';

export interface StatClaimsController extends Loader<StatClaim[]> {
  action: Action;
  handleDecide: (claimId: number, accept: boolean) => Promise<void>;
}

export function useStatClaims(token: string, contractId: number): StatClaimsController {
  const loader = useLoader(
    () => statClaimApi.list(token, contractId),
    (claims) => claims.length === 0,
    'Sin asistencias ni atajadas en este partido.',
    `stat-claims-${contractId}`,
  );
  const action = useAction();
  const { handleReload } = loader;
  const handleDecide = useCallback(
    async (claimId: number, accept: boolean) => {
      await action.run(
        () => statClaimApi.decide(token, claimId, accept),
        accept ? 'Estadística confirmada.' : 'Estadística rechazada: no cuenta.',
        handleReload,
      );
    },
    [action, handleReload, token],
  );
  return { ...loader, action, handleDecide };
}
