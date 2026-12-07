import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { LineupController } from '../src/controllers/useLineup';
import { LineupScreen } from '../src/ui/screens/LineupScreen';
import { idleAction } from './fixtures';

describe('LineupScreen', () => {
  const members = ['José', 'Luis'].map((name, i) => ({
    user_id: i + 1,
    display_name: name,
    role: 'PLAYER' as const,
    position: null,
    listed: false,
    matches: 0,
    goals: 0,
  }));
  const lineup = (goalkeeper: number | null): LineupController => ({
    played: [1, 2],
    goals: {},
    kinds: {},
    stats: {},
    goalkeeper,
    error: null,
    action: idleAction(),
    handleToggle: jest.fn(),
    handleGoals: jest.fn(),
    handleAddKind: jest.fn(),
    handleRemoveKind: jest.fn(),
    handleStat: jest.fn(),
    handleGoalkeeper: jest.fn(),
    handleSubmit: jest.fn(async () => undefined),
  });
  const show = (c: LineupController) =>
    render(
      <LineupScreen
        controller={c}
        squad={{ kind: 'success', data: members }}
        teamScore={2}
        onRetry={jest.fn()}
        onBack={jest.fn()}
      />,
    );

  test('asistencias para todos; atajadas solo en la fila del arquero', async () => {
    await show(lineup(2));
    expect(screen.getByLabelText('Asistencias de José')).toBeTruthy();
    expect(screen.getByLabelText('Asistencias de Luis')).toBeTruthy();
    expect(screen.getByLabelText('Atajadas de Luis')).toBeTruthy();
    expect(screen.getByLabelText('Penales atajados de Luis')).toBeTruthy();
    expect(screen.queryByLabelText('Atajadas de José')).toBeNull();
  });

  test('tocar un jugador en Arquero lo elige; sin arquero no hay atajadas', async () => {
    const c = lineup(null);
    await show(c);
    expect(screen.queryByLabelText('Atajadas de José')).toBeNull();
    await fireEvent.press(screen.getAllByLabelText('Luis')[1] as never);
    expect(c.handleGoalkeeper).toHaveBeenCalledWith(2);
  });
});
