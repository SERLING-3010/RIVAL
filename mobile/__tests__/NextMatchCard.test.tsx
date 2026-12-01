import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { NextMatch } from '../src/domain/nextMatchModels';
import { NextMatchCard } from '../src/ui/components/NextMatchCard';

const team = (id: number, name: string) => ({
  id, name, sport_code: 'FOOTBALL', modality_code: 'F5', city: 'Galapa', neighborhood: 'Centro', member_count: 5,
  has_coach: false,
});
const match = (over: Partial<NextMatch> = {}): NextMatch => ({
  contract_id: 9, host: team(10, 'Chuchuwaza'), guest: team(20, 'Rivales de Prueba'), my_team_id: 10,
  kickoff_at: '2026-12-05T13:00:00Z', place_note: 'Canchas de Prueba', live_phase: null, ...over,
});

describe('Próximo partido en Inicio (Sprint 40)', () => {
  test('muestra los equipos, la hora, el lugar y abre el partido', async () => {
    const open = jest.fn();
    await render(<NextMatchCard match={match()} onOpen={open} />);
    expect(screen.getByText('Próximo partido')).toBeTruthy();
    expect(screen.getByText('Fútbol 5')).toBeTruthy();
    expect(screen.getByText('Rivales de Prueba')).toBeTruthy();
    expect(screen.getByText('sáb 05/12 08:00')).toBeTruthy();
    expect(screen.getByText('Canchas de Prueba')).toBeTruthy();
    await fireEvent.press(screen.getByText('Ver partido'));
    expect(open).toHaveBeenCalledWith(9);
  });

  test('si se está jugando, lo dice', async () => {
    await render(<NextMatchCard match={match({ live_phase: 'FIRST_HALF' })} onOpen={jest.fn()} />);
    expect(screen.getByText('En vivo ahora')).toBeTruthy();
    expect(screen.getByText('Ver en vivo')).toBeTruthy();
  });
});
