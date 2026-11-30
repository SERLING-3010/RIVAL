import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { MyCoachInvitesController } from '../src/controllers/useCoachGuests';
import type { MyGuestInvitesController } from '../src/controllers/useGuests';
import { CardProfileScreen } from '../src/ui/screens/CardProfileScreen';
import { ChoosePathScreen } from '../src/ui/screens/ChoosePathScreen';
import { GuestInvitesScreen } from '../src/ui/screens/GuestInvitesScreen';

const idle = () => ({ busy: false, message: null, run: jest.fn(async () => undefined) });
const noCoachInvites = (): MyCoachInvitesController => ({
  state: { kind: 'success', data: [] },
  handleReload: jest.fn(),
  action: idle(),
  handleDecide: jest.fn(async () => undefined),
});

describe('Crea tu ficha y refuerzos (Sprint 32)', () => {
  test('el jugador elige posición y pie antes de crear su ficha', async () => {
    const save = jest.fn(async (_p: object) => undefined);
    await render(<CardProfileScreen roles={['PLAYER']} onSave={save} onLogout={jest.fn()} />);
    await fireEvent.press(screen.getByText('Crear mi ficha'));
    expect(screen.getByText('Elige tu posición.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Delantero'));
    await fireEvent.press(screen.getByText('Izquierdo'));
    await fireEvent.press(screen.getByText('Crear mi ficha'));
    expect(save).toHaveBeenCalledWith({
      position: 'DEL',
      foot: 'LEFT',
      nickname: undefined,
      name_choice: 'FULL',
    });
  });

  test('el DT elige formación y estilo', async () => {
    const save = jest.fn(async (_p: object) => undefined);
    await render(<CardProfileScreen roles={['COACH']} onSave={save} onLogout={jest.fn()} />);
    await fireEvent.press(screen.getByText('2-3-1'));
    await fireEvent.press(screen.getByText('Contragolpe'));
    await fireEvent.press(screen.getByText('Crear mi ficha'));
    expect(save).toHaveBeenCalledWith({ formation: '2-3-1', style: 'COUNTER' });
  });

  test('después de la ficha se elige el camino', async () => {
    const pick = jest.fn();
    await render(<ChoosePathScreen onPick={pick} />);
    await fireEvent.press(screen.getByText('Seguir como agente libre'));
    expect(pick).toHaveBeenCalledWith('freeAgentPanel');
  });

  test('el agente libre acepta jugar como refuerzo', async () => {
    const c: MyGuestInvitesController = {
      state: {
        kind: 'success',
        data: [
          {
            id: 4,
            contract_id: 9,
            team: 'Águilas',
            user_id: 2,
            player_name: 'Yo',
            status: 'INVITED',
            kickoff_at: '2026-12-05T20:00:00Z',
          },
        ],
      },
      handleReload: jest.fn(),
      action: idle(),
      handleDecide: jest.fn(async () => undefined),
    };
    await render(<GuestInvitesScreen controller={c} coach={noCoachInvites()} onBack={jest.fn()} />);
    expect(screen.getByText('Águilas te invita')).toBeTruthy();
    await fireEvent.press(screen.getByText('Acepto jugar ese partido'));
    expect(c.handleDecide).toHaveBeenCalledWith(4, true);
  });
});
