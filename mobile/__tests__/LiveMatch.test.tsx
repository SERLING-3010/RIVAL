import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { LiveMatchController } from '../src/controllers/useLiveMatch';
import type { LiveMatch } from '../src/domain/liveModels';
import { ResultPanel } from '../src/ui/components/ResultPanel';
import { LiveMatchScreen } from '../src/ui/screens/LiveMatchScreen';

const host = { id: 10, name: 'Águilas' };
const guest = { id: 20, name: 'Bravos' };

function live(over: Partial<LiveMatch> = {}): LiveMatch {
  return {
    contract_id: 1, mode: 'HALVES_25', phase: 'FIRST_HALF', half_minutes: 25,
    first_half_start: '2026-12-05T18:00:00Z', first_half_end: null, second_half_start: null, ended_at: null,
    auto_ended: false, started_by_name: 'Sergio', host_score: 1, guest_score: 0,
    goals: [{ id: 3, team_id: 10, scorer_id: 7, scorer_name: 'Juan Pérez', kind: null, period: 1, minute: 7,
      added: 0, can_remove: true }],
    can_control: true, can_score_for: [10, 20],
    eligible: { '10': [{ user_id: 7, display_name: 'Juan Pérez' }], '20': [] },
    first_seconds: null, second_seconds: null, total_seconds: null, server_now: '2026-12-05T18:10:00Z', ...over,
  };
}

function controller(data: LiveMatch | null, busy = false): LiveMatchController {
  return {
    state: { kind: 'success', data }, receivedAt: Date.now(),
    action: { busy, message: null, run: jest.fn(async () => undefined) },
    handleStart: jest.fn(async () => undefined), handleHalfTime: jest.fn(async () => undefined),
    handleSecondHalf: jest.fn(async () => undefined), handleEnd: jest.fn(async () => undefined),
    handleAddGoal: jest.fn(async () => undefined), handleRemoveGoal: jest.fn(async () => undefined),
    handleReload: jest.fn(),
  };
}

const show = async (c: LiveMatchController, canStart = true) =>
  await render(<LiveMatchScreen controller={c} host={host} guest={guest} canStart={canStart} defaultMode="HALVES_25"
    onBack={jest.fn()} />);

describe('Partido en vivo (Sprint 39)', () => {
  test('antes de empezar, el staff elige el modo (25 por omisión) e inicia', async () => {
    const c = controller(null);
    await show(c);
    expect(screen.getByRole('checkbox', { name: '2 × 25 min' }).props.accessibilityState.checked).toBe(true);
    await fireEvent.press(screen.getByText('Iniciar partido'));
    expect(c.handleStart).toHaveBeenCalledWith('HALVES_25');
  });

  test('el planillero ve los dos «+ Gol», anula y maneja el reloj', async () => {
    const c = controller(live());
    await show(c);
    expect(screen.getByText('Planillero: Sergio')).toBeTruthy();
    await fireEvent.press(screen.getByText('+ Gol Bravos'));
    await fireEvent.press(screen.getByText('Anotar gol'));
    expect(c.handleAddGoal).toHaveBeenCalledWith(20, null, null);
    await fireEvent.press(screen.getByText('Anular'));
    expect(c.handleRemoveGoal).toHaveBeenCalledWith(3);
    await fireEvent.press(screen.getByText('Fin 1.er tiempo'));
    expect(c.handleHalfTime).toHaveBeenCalled();
  });

  test('quien no es planillero solo mira', async () => {
    await show(controller(live({ can_control: false, can_score_for: [], goals: [] })), false);
    expect(screen.queryByText('+ Gol Águilas')).toBeNull();
    expect(screen.queryByText('Terminar partido')).toBeNull();
    expect(screen.getByText('1 – 0')).toBeTruthy();
  });

  test('con una acción en curso no se anota dos veces', async () => {
    const c = controller(live(), true);
    await show(c);
    await fireEvent.press(screen.getByText('+ Gol Águilas'));
    expect(screen.queryByText('Anotar gol')).toBeNull();
  });

  test('el reporte llega prellenado con el marcador en vivo', async () => {
    const contract = { host: { name: 'Águilas' }, guest: { name: 'Bravos' }, result: null } as never;
    await render(<ResultPanel contract={contract} canReport busy={false} onReport={jest.fn()} suggested={{ host: 2, guest: 1 }} />);
    expect(screen.getByDisplayValue('2')).toBeTruthy();
    expect(screen.getByDisplayValue('1')).toBeTruthy();
  });
});

test('el marcador en vivo llena el reporte aunque llegue después del contrato', async () => {
  const contract = { host: { name: 'Águilas' }, guest: { name: 'Bravos' }, result: null } as never;
  const panel = (suggested?: { host: number; guest: number }) => (
    <ResultPanel contract={contract} canReport busy={false} onReport={jest.fn()} suggested={suggested} />
  );
  const view = await render(panel());
  await view.rerender(panel({ host: 3, guest: 2 }));
  expect(screen.getByDisplayValue('3')).toBeTruthy();
  expect(screen.getByDisplayValue('2')).toBeTruthy();
});
