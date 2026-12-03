import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type {
  ContractCoachGuestsController,
  MyCoachInvitesController,
} from '../src/controllers/useCoachGuests';
import type { ContractGuestsController } from '../src/controllers/useGuests';
import type { MyGuestInvitesController } from '../src/controllers/useGuests';
import { ContractGuestsScreen } from '../src/ui/screens/ContractGuestsScreen';
import { GuestInvitesScreen } from '../src/ui/screens/GuestInvitesScreen';

const idle = () => ({ busy: false, message: null, run: jest.fn(async () => undefined) });
const invite = {
  id: 7,
  contract_id: 9,
  team: 'Águilas',
  coach_id: 5,
  coach_name: 'Profe Ruiz',
  status: 'INVITED' as const,
  kickoff_at: '2026-12-05T20:00:00Z',
};

describe('DT invitado (Sprint 37)', () => {
  test('el equipo cambia a DT, ve los DT libres y los invita', async () => {
    const players: ContractGuestsController = {
      guests: { state: { kind: 'success', data: [] }, handleReload: jest.fn() },
      agents: {
        state: { kind: 'success', data: { items: [], page: 1, page_size: 20, total: 0 } },
        handleReload: jest.fn(),
      },
      action: idle(),
      handleInvite: jest.fn(async () => undefined),
      handleCancel: jest.fn(async () => undefined),
    };
    const coach: ContractCoachGuestsController = {
      invites: { state: { kind: 'success', data: [] }, handleReload: jest.fn() },
      coaches: {
        state: {
          kind: 'success',
          data: [
            {
              user_id: 5,
              display_name: 'Profe Ruiz',
              neighborhood: 'El Prado',
              city: 'Barranquilla',
              media: 71,
              tier: 'PLATA',
              formation: '4-3-3',
              style: 'ATTACKING',
              matches: 12,
            },
          ],
        },
        handleReload: jest.fn(),
      },
      action: idle(),
      handleInvite: jest.fn(async () => undefined),
      handleCancel: jest.fn(async () => undefined),
    };
    const card = jest.fn();
    await render(
      <ContractGuestsScreen controller={players} coach={coach} onCoachCard={card} onBack={jest.fn()} />,
    );
    await fireEvent.press(screen.getByText('DT'));
    expect(screen.getByText('Media 71 · 4-3-3 · Ofensivo · 12 partidos · El Prado')).toBeTruthy();
    await fireEvent.press(screen.getByText('Ver su carta de DT'));
    expect(card).toHaveBeenCalledWith(5);
    await fireEvent.press(screen.getByText('Invitar como DT'));
    expect(coach.handleInvite).toHaveBeenCalledWith(5);
  });

  test('el DT libre acepta dirigir el partido', async () => {
    const players: MyGuestInvitesController = {
      state: { kind: 'success', data: [] },
      handleReload: jest.fn(),
      action: idle(),
      handleDecide: jest.fn(async () => undefined),
    };
    const coach: MyCoachInvitesController = {
      state: { kind: 'success', data: [invite] },
      handleReload: jest.fn(),
      action: idle(),
      handleDecide: jest.fn(async () => undefined),
    };
    await render(<GuestInvitesScreen controller={players} coach={coach} onBack={jest.fn()} />);
    expect(screen.getByText('Águilas te invita a dirigir')).toBeTruthy();
    await fireEvent.press(screen.getByText('Acepto dirigir ese partido'));
    expect(coach.handleDecide).toHaveBeenCalledWith(7, true);
  });
});
