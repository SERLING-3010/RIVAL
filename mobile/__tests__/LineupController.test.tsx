import { describe, expect, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { useLineup } from '../src/controllers/useLineup';

const setup = () => renderHook(() => useLineup('t', 1, 2, () => undefined));

describe('useLineup: arquero', () => {
  test('al cambiar o quitar el arquero se borran sus atajadas', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.handleToggle(1);
      result.current.handleToggle(2);
    });
    await act(async () => result.current.handleGoalkeeper(1));
    await act(async () => result.current.handleStat(1, 'saves', '5'));
    await act(async () => result.current.handleStat(1, 'penaltiesSaved', '1'));
    await act(async () => result.current.handleGoalkeeper(2));
    expect(result.current.stats[1]).toMatchObject({ saves: '', penaltiesSaved: '' });
    await act(async () => result.current.handleStat(2, 'saves', '4'));
    await act(async () => result.current.handleGoalkeeper(2));
    expect(result.current.goalkeeper).toBeNull();
    expect(result.current.stats[2]?.saves).toBe('');
  });

  test('al desmarcar al arquero y volver a elegirlo no reaparecen valores', async () => {
    const { result } = await setup();
    await act(async () => result.current.handleToggle(1));
    await act(async () => result.current.handleGoalkeeper(1));
    await act(async () => result.current.handleStat(1, 'saves', '5'));
    await act(async () => result.current.handleToggle(1));
    await act(async () => result.current.handleToggle(1));
    await act(async () => result.current.handleGoalkeeper(1));
    expect(result.current.stats[1]?.saves).toBe('');
  });
});
