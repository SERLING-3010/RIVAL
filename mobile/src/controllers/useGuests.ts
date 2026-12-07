// Refuerzos (Sprint 32): invitar agentes libres a un partido y responder mis invitaciones.

import { useCallback } from 'react';

import type { Guest } from '../domain/guestModels';
import type { FreeAgentPage } from '../domain/matchModels';
import { guestApi } from '../services/guestApi';
import { scoutingApi } from '../services/scoutingApi';
import type { Action } from './useAction';
import { useAction } from './useAction';
import type { Loader } from './useLoader';
import { useLoader } from './useLoader';

export interface ContractGuestsController {
  guests: Loader<Guest[]>;
  agents: Loader<FreeAgentPage>;
  action: Action;
  handleInvite: (userId: number) => Promise<void>;
  handleCancel: (guestId: number) => Promise<void>;
}

export function useContractGuests(
  token: string,
  contractId: number,
  sport: string,
  city: string,
): ContractGuestsController {
  const action = useAction();
  const guests = useLoader(
    () => guestApi.forContract(token, contractId),
    () => false,
    '',
    `guests|${contractId}`,
  );
  const agents = useLoader(
    () => scoutingApi.freeAgents(token, sport, city, undefined, 1),
    (page) => page.items.length === 0,
    `No hay agentes libres publicados en ${city}.`,
    `guest-agents|${sport}|${city}`,
  );
  const reload = guests.handleReload;
  const handleInvite = useCallback(
    (userId: number) =>
      action.run(
        () => guestApi.invite(token, contractId, userId),
        'Invitación enviada. Ahora decide el jugador.',
        reload,
      ),
    [action, contractId, reload, token],
  );
  const handleCancel = useCallback(
    (guestId: number) => action.run(() => guestApi.cancel(token, guestId), 'Invitación cancelada.', reload),
    [action, reload, token],
  );
  return { guests, agents, action, handleInvite, handleCancel };
}

export interface MyGuestInvitesController extends Loader<Guest[]> {
  action: Action;
  handleDecide: (guestId: number, accept: boolean) => Promise<void>;
}

export function useMyGuestInvites(token: string): MyGuestInvitesController {
  const action = useAction();
  const loader = useLoader(
    () => guestApi.mine(token),
    (items) => items.length === 0,
    'No tienes invitaciones como refuerzo.',
    'my-guest-invites',
  );
  const { handleReload } = loader;
  const handleDecide = useCallback(
    (guestId: number, accept: boolean) =>
      action.run(
        () => guestApi.decide(token, guestId, accept),
        accept ? '¡Listo! Juegas ese partido como refuerzo.' : 'Rechazaste la invitación.',
        handleReload,
      ),
    [action, handleReload, token],
  );
  return { ...loader, action, handleDecide };
}
