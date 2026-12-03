// Pantalla «Prodigios» y vitrina PRODIGY: una sola carta animada a la vez.
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useEffect } from 'react';

import type { Loader } from '../src/controllers/useLoader';
import type { CardFaceData } from '../src/domain/cardModels';
import type { Prodigy, ProdigyCode, ProdigyPage } from '../src/domain/prodigyModels';
import { PRODIGY_POWER } from '../src/domain/prodigyModels';
import { ShowcaseFront } from '../src/ui/components/ShowcaseFront';
import { ProdigiesScreen } from '../src/ui/screens/ProdigiesScreen';

// El objeto real del módulo (no la copia del import): ahí miran los ganchos de la carta.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const skiaModule = require('@shopify/react-native-skia') as typeof import('@shopify/react-native-skia');
const mockClock = jest.spyOn(skiaModule, 'useClock');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const reaModule = require('react-native-reanimated') as typeof import('react-native-reanimated');
// Cartas animadas montadas ahora mismo: cada una registra un sensor al montarse y lo suelta al desmontarse.
let liveCards = 0;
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

// En Jest no hay sensor de inclinación: la carta animada lo avisa; se calla solo ese aviso.
const realWarn = console.warn;
jest.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
  if (!String(args[0]).includes('Sensor is not available')) realWarn(...args);
});

const face: CardFaceData = {
  media: 96,
  position: 'DEL',
  crest: 'CH',
  tier: 'ORO',
  name: 'Ana Ruiz',
  stats: [{ value: '97', label: 'VEL' }, { value: '93', label: 'REG' }],
};
const CODES = Object.keys(PRODIGY_POWER) as ProdigyCode[];

function prodigy(code: ProdigyCode, over: Partial<Prodigy> = {}): Prodigy {
  return {
    code,
    title: `Título ${code}`,
    min_media: 95,
    earned_at: null,
    goals: Array.from({ length: 15 }, (_, i) => ({
      title: `Desafío ${code} ${i + 1}`,
      live: i === 0,
      current: 0,
      target: 2,
      done: false,
    })),
    ...over,
  };
}

const loader = (cards: Prodigy[]): Loader<ProdigyPage> => ({
  state: { kind: 'success', data: { karma: { hero: 14, villain: 9, side: 'HEROE' }, cards } },
  handleReload: jest.fn(),
});

const show = (cards: Prodigy[]) => <ProdigiesScreen controller={loader(cards)} face={face} onBack={jest.fn()} />;

afterEach(() => {
  mockClock.mockClear();
});

describe('ProdigiesScreen', () => {
  test('muestra el karma y las 7 cartas con «0 de 15», todas quietas', async () => {
    await render(show(CODES.map((c) => prodigy(c))));
    expect(screen.getByText('Héroe 14 · Villano 9')).toBeTruthy();
    expect(screen.getAllByText('0 de 15')).toHaveLength(7);
    expect(screen.getAllByText('Media pedida: 95')).toHaveLength(7);
    expect(screen.getAllByTestId('prodigy-canvas')).toHaveLength(7);
    expect(mockClock).not.toHaveBeenCalled();
  });

  test('al tocar una aparecen sus 15 desafíos y solo esa se anima', async () => {
    await render(show(CODES.map((c) => prodigy(c))));
    expect(screen.queryByText('Desafío PRODIGIO_NEON 1')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Ver desafíos de Título PRODIGIO_NEON'));
    for (let i = 1; i <= 15; i += 1) expect(screen.getByText(`Desafío PRODIGIO_NEON ${i}`)).toBeTruthy();
    expect(screen.getAllByText('en vivo')).toHaveLength(1);
    expect(screen.getAllByText('0/2')).toHaveLength(15);
    expect(mockClock).toHaveBeenCalled();
  });

  test('una ganada muestra «Ganada» y «Ver revelación»', async () => {
    const won = prodigy('PRODIGIO_BRASA', {
      earned_at: '2026-11-28T22:30:00Z',
      goals: prodigy('PRODIGIO_BRASA').goals.map((g) => ({ ...g, current: 2, done: true })),
    });
    await render(show(CODES.map((c) => (c === 'PRODIGIO_BRASA' ? won : prodigy(c)))));
    expect(screen.getByText(/Ganada el/)).toBeTruthy();
    expect(screen.getByText('15 de 15')).toBeTruthy();
    await fireEvent.press(screen.getByText('Ver revelación'));
    expect(screen.getByLabelText('Cerrar la revelación')).toBeTruthy();
  });

  test('con una carta abierta, «Ver revelación» deja una sola carta animada', async () => {
    const won = prodigy('PRODIGIO_BRASA', { earned_at: '2026-11-28T22:30:00Z' });
    await render(show(CODES.map((c) => (c === 'PRODIGIO_BRASA' ? won : prodigy(c)))));
    await fireEvent.press(screen.getByLabelText('Ver desafíos de Título PRODIGIO_BRASA'));
    expect(liveCards).toBe(1); // la abierta
    await fireEvent.press(screen.getByText('Ver revelación'));
    expect(screen.getAllByTestId('prodigy-canvas')).toHaveLength(8); // 7 en la lista + la revelación
    expect(liveCards).toBe(1); // solo la de la revelación
    await fireEvent.press(screen.getByLabelText('Cerrar la revelación'));
    expect(liveCards).toBe(1); // vuelve a animarse la abierta
  });
});

describe('vitrina PRODIGY', () => {
  const showcase = { kind: 'PRODIGY' as const, ref: 'PRODIGIO_NEON', event: null };

  test('se dibuja con la carta Prodigio en el color del karma que trae la vitrina (sin dato, Héroe)', async () => {
    await render(<ShowcaseFront face={face} showcase={{ ...showcase, karma: 'VILLANO' }} still />);
    expect(screen.getByLabelText(/Neón, Villano: Ana Ruiz/)).toBeTruthy();
    await render(<ShowcaseFront face={face} showcase={showcase} still />);
    expect(screen.getByLabelText(/Neón, Héroe: Ana Ruiz/)).toBeTruthy();
  });

  test('las vistas previas no usan el reloj; la carta grande sí', async () => {
    await render(<ShowcaseFront face={face} showcase={showcase} still />);
    expect(mockClock).not.toHaveBeenCalled();
    await render(<ShowcaseFront face={face} showcase={showcase} />);
    expect(mockClock).toHaveBeenCalled();
  });
});
