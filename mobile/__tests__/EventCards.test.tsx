import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { EventCard } from '../src/domain/eventModels';
import type { PlayerCard } from '../src/domain/managerModels';
import { EventGallery } from '../src/ui/components/EventGallery';
import { ShowcaseScreen } from '../src/ui/screens/ShowcaseScreen';

const duel: EventCard = {
  id: 9,
  code: 'DUELO',
  label: 'Águilas vs Bravos',
  city: 'Barranquilla',
  media: 58,
  attributes: ['SPD', 'FIN', 'PAS', 'CTL', 'TKL', 'STR'].map((code) => ({ code, value: 58 })),
  facts: { matches: 3, wins: 2, goals: 4, rating: null },
  earned_at: '2026-11-29T20:00:00Z',
};

const player = {
  user_id: 3,
  display_name: 'Sergio Rodríguez',
  card_name: 'Serling',
  position: 'Delantero',
  sports: ['FOOTBALL'],
  teams: [],
  matches: 3,
  goals: 4,
  wins: 2,
  draws: 1,
  losses: 0,
  rating_average: null,
  rating_votes: 0,
  events: [duel],
  showcase: null,
  card: {
    media: 58,
    tier: 'BRONCE',
    next_tier: 'PLATA',
    media_to_next: 7,
    display_tier: 'BRONCE',
    market_value: 300,
    specials: [],
    hat_tricks: 0,
    check_ins: 0,
    recent: [],
    badges: [],
    attribute_kind: 'FWD',
    attributes: duel.attributes.map((a) => ({ ...a, progress: 0 })),
    calibration_left: 2,
    feat_bonus: 0,
    feats: [],
  },
} as PlayerCard;

describe('Cartas de evento y carta que se muestra (Sprint 36)', () => {
  test('la galería muestra la carta de evento con el apodo', async () => {
    await render(<EventGallery player={player} />);
    expect(screen.getByText('Mis cartas de evento (1)')).toBeTruthy();
    expect(screen.getByLabelText('Carta de evento Duelo: Águilas vs Bravos. Serling, media 58')).toBeTruthy();
  });

  test('se elige la carta que se muestra entre las que ya ganó', async () => {
    const choose = jest.fn(async (_o: unknown) => undefined);
    const loader = { state: { kind: 'success' as const, data: player }, handleReload: jest.fn() };
    await render(<ShowcaseScreen controller={loader} onChoose={choose} onBack={jest.fn()} />);
    await fireEvent.press(screen.getByLabelText('Mostrar Duelo · Águilas vs Bravos'));
    expect(choose).toHaveBeenCalledWith(expect.objectContaining({ kind: 'EVENT', ref: '9' }));
    expect(screen.getByLabelText('Mostrar Bronce')).toBeTruthy(); // su básica actual
    await fireEvent.press(screen.getByText('Mostrar mi mejor carta'));
    expect(choose).toHaveBeenLastCalledWith(null);
  });
});
