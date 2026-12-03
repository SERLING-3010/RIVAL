import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { StatClaimsController } from '../src/controllers/useStatClaims';
import type { StatClaim } from '../src/domain/statClaims';
import { StatClaimsPanel } from '../src/ui/components/StatClaimsPanel';

const claim = (over: Partial<StatClaim> = {}): StatClaim => ({
  id: 4,
  team_id: 1,
  user_id: 7,
  display_name: 'Andrés Mejía',
  stat: 'SAVE',
  amount: 5,
  status: 'PENDING',
  claimed_at: '2026-11-25T12:00:00Z',
  can_decide: true,
  ...over,
});

const controller = (claims: StatClaim[]): StatClaimsController => ({
  state: { kind: 'success', data: claims },
  handleReload: jest.fn(),
  action: { busy: false, message: null, run: jest.fn(async () => undefined) },
  handleDecide: jest.fn(async () => undefined),
});

describe('StatClaimsPanel', () => {
  test('el rival confirma o rechaza cada estadística', async () => {
    const c = controller([
      claim(),
      claim({ id: 5, stat: 'ASSIST', amount: 1, status: 'CONFIRMED', can_decide: false }),
    ]);
    await render(<StatClaimsPanel controller={c} />);
    expect(screen.getByText(/Atajadas: 5/)).toBeTruthy();
    expect(screen.getByText(/Asistencias: 1/)).toBeTruthy();
    expect(screen.getByText('Confirmado por el rival')).toBeTruthy();
    expect(screen.getAllByText('Confirmar')).toHaveLength(1); // solo la pendiente
    await fireEvent.press(screen.getByText('Confirmar'));
    expect(c.handleDecide).toHaveBeenCalledWith(4, true);
    await fireEvent.press(screen.getByText('No fue así'));
    expect(c.handleDecide).toHaveBeenCalledWith(4, false);
  });

  test('sin decisión posible no hay botones', async () => {
    await render(<StatClaimsPanel controller={controller([claim({ can_decide: false })])} />);
    expect(screen.queryByText('Confirmar')).toBeNull();
    expect(screen.queryByText('No fue así')).toBeNull();
  });

  test('sin estadísticas no se muestra', async () => {
    await render(
      <StatClaimsPanel controller={{ ...controller([]), state: { kind: 'empty', message: '' } }} />,
    );
    expect(screen.queryByText('Asistencias y atajadas')).toBeNull();
  });
});
