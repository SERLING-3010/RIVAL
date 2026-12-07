// DT invitado (Sprint 37): invitar a un DT libre a un partido y responder mis invitaciones como DT.

import { useCallback } from 'react';

import type { CoachGuest, FreeCoach } from '../domain/coachGuestModels';
import { coachGuestApi } from '../services/coachGuestApi';
import type { Action } from './useAction';
import { useAction } from './useAction';
import type { Loader } from './useLoader';
import { useLoader } from './useLoader';

export interface ContractCoachGuestsController {
  invites: Loader<CoachGuest[]>;
  coaches: Loader<FreeCoach[]>;
  action: Action;
  handleInvite: (userId: number) => Promise<void>;
  handleCancel: (guestId: number) => Promise<void>;
}

export function useContractCoachGuests(
  token: string,
  contractId: number,
  sport: string,
  city: string,
): ContractCoachGuestsController {
  const action = useAction();
  const invites = useLoader(
    () => coachGuestApi.forContract(token, contractId),
    () => false,
    '',
    `coach-guests|${contractId}`,
  );
  const coaches = useLoader(
    () => coachGuestApi.freeCoaches(token, sport, city),
    (items) => items.length === 0,
    `No hay DT libres en ${city}.`,
    `free-coaches|${sport}|${city}`,
  );
  const reload = invites.handleReload;
  const handleInvite = useCallback(
    (userId: number) =>
      action.run(
        () => coachGuestApi.invite(token, contractId, userId),
        'Invitación enviada. Ahora decide el DT.',
        reload,
      ),
    [action, contractId, reload, token],
  );
  const handleCancel = useCallback(
    (guestId: number) =>
      action.run(() => coachGuestApi.cancel(token, guestId), 'Invitación cancelada.', reload),
    [action, reload, token],
  );
  return { invites, coaches, action, handleInvite, handleCancel };
}

export interface MyCoachInvitesController extends Loader<CoachGuest[]> {
  action: Action;
  handleDecide: (guestId: number, accept: boolean) => Promise<void>;
}

export function useMyCoachInvites(token: string): MyCoachInvitesController {
  const action = useAction();
  const loader = useLoader(
    () => coachGuestApi.mine(token),
    () => false,
    '',
    'my-coach-invites',
  );
  const { handleReload } = loader;
  const handleDecide = useCallback(
    (guestId: number, accept: boolean) =>
      action.run(
        () => coachGuestApi.decide(token, guestId, accept),
        accept ? '¡Listo! Diriges ese partido como DT invitado.' : 'Rechazaste la invitación.',
        handleReload,
      ),
    [action, handleReload, token],
  );
  return { ...loader, action, handleDecide };
}
