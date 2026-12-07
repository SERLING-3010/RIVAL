// Prodigio recién ganado en la ficha propia (regla AC): se revela con su carta animada y, mientras la
// revelación está montada, el frente de la ficha queda quieto (una sola carta animada a la vez).
import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useEffect } from 'react';

import type { PlayerCard } from '../src/domain/managerModels';
import { playerItems } from '../src/domain/newExtras';
import { ProdigiesScreen } from '../src/ui/screens/ProdigiesScreen';
import { PlayerCardScreen } from '../src/ui/screens/PlayerCardScreen';
import { team } from './fixtures';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const reaModule = require('react-native-reanimated') as typeof import('react-native-reanimated');
let liveCards = 0; // cartas animadas montadas: cada una registra un sensor
const realSensor = reaModule.useAnimatedSensor;
jest.spyOn(reaModule, 'useAnimatedSensor').mockImplementation((...args: Parameters<typeof realSensor>) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    liveCards += 1;
    return () => {
      liveCards -= 1;
    };
  }, []);
  return realSensor(...args);
});
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { __esModule: true, ...actual, useReducedMotion: () => false };
});
const realWarn = console.warn;
jest.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
  if (!String(args[0]).includes('Sensor is not available')) realWarn(...args);
});

const NEON = { code: 'PRODIGIO_NEON' as const, title: 'Neón', earned_at: '2026-12-01T00:00:00Z' };
const player: PlayerCard = {
  user_id: 7,
  display_name: 'Ana Ruiz',
  position: 'Delantero',
  sports: ['FOOTBALL'],
  teams: [team(1, 'Chuchuwaza')],
  matches: 300,
  goals: 250,
  wins: 200,
  draws: 50,
  losses: 50,
  rating_average: 9.1,
  rating_votes: 120,
  showcase: { kind: 'PRODIGY', ref: 'PRODIGIO_NEON', event: null, karma: 'HEROE' }, // frente animado
  card: {
    media: 97,
    tier: 'ORO_BRILLANTE',
    next_tier: null,
    media_to_next: 0,
    display_tier: 'ORO_BRILLANTE',
    market_value: 9000,
    specials: [],
    hat_tricks: 20,
    check_ins: 50,
    attribute_kind: 'FWD',
    attributes: [{ code: 'SPD', value: 97, progress: 10 }],
    calibration_left: 0,
    feat_bonus: 0,
    feats: [],
    recent: ['W'],
    badges: [],
    prodigies: [{ ...NEON, earned_side: 'VILLANO' }],
    prodigy_karma: 'HEROE',
  },
};

const screenWith = (reveal: boolean) => {
  const [item] = playerItems([], [], player.card.prodigies ?? [], player.card.prodigy_karma ?? null);
  return (
    <PlayerCardScreen
      controller={{ state: { kind: 'success', data: player }, handleReload: jest.fn() }}
      onReport={jest.fn()}
      onBadges={jest.fn()}
      onBack={jest.fn()}
      newCard={{ reveal: null, handleDone: jest.fn() }}
      newExtra={{ reveal: reveal ? (item ?? null) : null, handleDone: jest.fn() }}
    />
  );
};

describe('Prodigio recién ganado', () => {
  test('se revela con su carta, dice el karma con que se ganó y deja una sola carta animada', async () => {
    const view = await render(screenWith(true));
    expect(liveCards).toBe(0); // el sobre cerrado: la ficha, quieta
    await fireEvent.press(screen.getByLabelText('Revelar la carta nueva'));
    expect(screen.getByText('CARTA PRODIGIO · GANADA COMO VILLANO')).toBeTruthy();
    expect(screen.getAllByLabelText(/Neón, Héroe: Ana Ruiz/).length).toBeGreaterThan(0); // color del karma actual
    expect(liveCards).toBe(1); // solo la revelación
    await view.rerender(screenWith(false));
    expect(liveCards).toBe(1); // cerrada la revelación, vuelve a animarse el frente
  });
});

describe('ayuda del karma', () => {
  const page = { karma: { hero: 1, villain: 0, side: 'HEROE' as const }, cards: [] };
  const face = { media: 97, position: 'DEL', crest: 'CH', tier: 'ORO' as const, name: 'Ana Ruiz', stats: [] };
  const show = (own: boolean) => (
    <ProdigiesScreen
      controller={{ state: { kind: 'success', data: page }, handleReload: jest.fn() }}
      face={face}
      own={own}
      onBack={jest.fn()}
    />
  );

  test('habla de «tus» partidos en la ficha propia y de «sus» partidos en la de otra persona', async () => {
    await render(show(true));
    expect(screen.getByText(/Sale de tus últimos 30 partidos/)).toBeTruthy();
    await render(show(false));
    expect(screen.getByText(/Sale de sus últimos 30 partidos/)).toBeTruthy();
    expect(screen.queryByText(/tus últimos 30 partidos/)).toBeNull();
  });
});
