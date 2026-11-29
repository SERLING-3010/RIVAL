import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { CoachRatingController } from '../src/controllers/useCoach';
import type { CoachCard } from '../src/domain/coachModels';
import { CoachCardScreen } from '../src/ui/screens/CoachCardScreen';
import { RateCoachScreen } from '../src/ui/screens/RateCoachScreen';

const coach: CoachCard = {
  user_id: 3,
  display_name: 'Carlos Ruiz',
  formation: '2-3-1',
  style: 'COUNTER',
  teams: ['Águilas'],
  media: 61,
  tier: 'BRONCE',
  attributes: ['WIN', 'ATK', 'DEF', 'DEV', 'LEA', 'ORG'].map((code) => ({ code, value: 61, progress: 30 })),
  calibration_left: 2,
  matches: 3,
  wins: 2,
  draws: 1,
  losses: 0,
  titles: 0,
  rating_average: null,
  rating_votes: 0,
  feat_bonus: 2,
  feats: [
    {
      code: 'DT_MURO',
      bonus: 1,
      goal: '5 porterías a 0 seguidas',
      current: 5,
      target: 5,
      earned_at: '2026-11-28T10:00:00Z',
    },
    {
      code: 'DT_ESTRATEGA',
      bonus: 1,
      goal: '10 victorias en 15 partidos',
      current: 6,
      target: 10,
      earned_at: null,
    },
  ],
};

describe('Carta del DT (Sprint 33)', () => {
  test('muestra la pizarra, los hechos y el avance de sus atributos', async () => {
    const loader = { state: { kind: 'success' as const, data: coach }, handleReload: jest.fn() };
    await render(<CoachCardScreen controller={loader} onBack={jest.fn()} />);
    expect(screen.getByText('DT de Águilas')).toBeTruthy();
    expect(screen.getByLabelText('Pizarra: formación 2-3-1')).toBeTruthy();
    expect(screen.getByText('2-3-1 · Contragolpe')).toBeTruthy();
    expect(screen.getByLabelText('Liderazgo 61, 30 % para LEA 62')).toBeTruthy();
    expect(screen.getByText(/Te quedan 2 partidos de calibración/)).toBeTruthy();
    expect(screen.getByLabelText('DT · BRONCE: Carlos Ruiz, media 61')).toBeTruthy(); // Sprint 34: Pizarra
    expect(screen.getByLabelText('MURO TÁCTICO: Carlos Ruiz, media 61')).toBeTruthy(); // hazaña ganada
    expect(screen.getByText('6 de 10')).toBeTruthy(); // Estratega en avance
  });

  test('el jugador sorteado califica a su DT', async () => {
    const c: CoachRatingController = {
      state: {
        kind: 'success',
        data: [
          { contract_id: 8, coach_id: 3, coach_name: 'Carlos Ruiz', kickoff_at: '2026-11-28T20:00:00Z' },
        ],
      },
      handleReload: jest.fn(),
      action: { busy: false, message: null, run: jest.fn(async () => undefined) },
      handleRate: jest.fn(async () => undefined),
    };
    await render(<RateCoachScreen controller={c} onBack={jest.fn()} />);
    expect(screen.getByText('¿Cómo te dirigió Carlos Ruiz?')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('5 estrellas, Mucho mejor'));
    await fireEvent.press(screen.getByText('Enviar calificación'));
    expect(c.handleRate).toHaveBeenCalledWith(5);
  });
});
