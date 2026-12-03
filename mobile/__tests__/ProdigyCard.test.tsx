// Carta Prodigio definitiva: datos reales, variante quieta sin reloj ni sensor y las 14 combinaciones.
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { useReducedMotion } from 'react-native-reanimated';

import type { KarmaSide, PowerKey } from '../src/domain/prodigyModels';
import { statLines } from '../src/ui/prodigy/cardData';
import { ProdigyCard } from '../src/ui/prodigy/ProdigyCard';
import { POWER_ORDER, POWERS } from '../src/ui/prodigy/powers';
import { RevealStage } from '../src/ui/prodigy/RevealStage';
import { useReveal } from '../src/ui/prodigy/useReveal';

// Los objetos reales de los módulos (no la copia del import): ahí miran los ganchos de la carta.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const skiaModule = require('@shopify/react-native-skia') as typeof import('@shopify/react-native-skia');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const reaModule = require('react-native-reanimated') as typeof import('react-native-reanimated');
const mockClock = jest.spyOn(skiaModule, 'useClock');
const mockSensor = jest.spyOn(reaModule, 'useAnimatedSensor');

let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { __esModule: true, ...actual, useReducedMotion: () => mockReduced };
});

const STATS = ['VEL 97', 'REG 93', 'TIR 91', 'PAS 88', 'FÍS 84', 'DEF 52'];
const KARMAS: KarmaSide[] = ['HEROE', 'VILLANO'];
const KARMA_WORD: Record<KarmaSide, string> = { HEROE: 'Héroe', VILLANO: 'Villano' };
const COMBOS: [PowerKey, KarmaSide][] = POWER_ORDER.flatMap((p) => KARMAS.map((k): [PowerKey, KarmaSide] => [p, k]));

const card = (extra: { power?: PowerKey; karma?: KarmaSide; still?: boolean; onRevealed?: () => void } = {}) => (
  <ProdigyCard
    power={extra.power ?? 'voltaje'}
    karma={extra.karma ?? 'HEROE'}
    media={96}
    position="DC"
    name="Ana Ruiz"
    stats={STATS}
    width={200}
    still={extra.still}
    onRevealed={extra.onRevealed}
  />
);

afterEach(() => {
  mockReduced = false;
  mockClock.mockClear();
  mockSensor.mockClear();
});

describe('ProdigyCard', () => {
  test('still under reduced motion: sin reloj de Skia ni sensor', async () => {
    mockReduced = true;
    await render(card());
    expect(screen.getByTestId('prodigy-canvas')).toBeTruthy();
    expect(mockClock).not.toHaveBeenCalled();
    expect(mockSensor).not.toHaveBeenCalled();
  });

  test('still (lista) con movimiento normal: tampoco reloj ni sensor', async () => {
    await render(card({ still: true }));
    expect(mockClock).not.toHaveBeenCalled();
    expect(mockSensor).not.toHaveBeenCalled();
  });

  test('la carta animada sí usa el reloj y el sensor (control)', async () => {
    await render(card());
    expect(mockClock).toHaveBeenCalled();
    expect(mockSensor).toHaveBeenCalled();
  });

  test.each(COMBOS)('dibuja %s · %s con sus datos', async (power, karma) => {
    mockReduced = true;
    await render(card({ power, karma }));
    const label = screen.getByTestId('prodigy-canvas').props.accessibilityLabel as string;
    expect(label).toContain(POWERS[power].name);
    expect(label).toContain(KARMA_WORD[karma]);
    expect(label).toContain('Ana Ruiz');
    expect(label).toContain('96');
  });

  test('con «reducir movimiento» la revelación termina enseguida y avisa', async () => {
    mockReduced = true;
    const onRevealed = jest.fn();
    await render(card({ power: 'neon', karma: 'VILLANO', onRevealed }));
    expect(onRevealed).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText(/Neón, Villano/)).toBeTruthy();
  });

  test('RevealStage sigue funcionando con las props nuevas', async () => {
    mockReduced = true;
    function Stage() {
      const reveal = useReveal(useReducedMotion());
      return <RevealStage power="brasa" karma="HEROE" media={96} position="MC" name="Ana" stats={STATS} reveal={reveal} />;
    }
    await render(<Stage />);
    expect(screen.getByLabelText(/Brasa, Héroe/)).toBeTruthy();
  });
});

describe('useReveal', () => {
  test('con movimiento, la revelación arranca oculta (sin destello de la carta final)', async () => {
    let seen: { opacity: number; scale: number; ignite: number } | null = null;
    function Probe() {
      const r = useReveal(false);
      seen = { opacity: r.opacity.value, scale: r.scale.value, ignite: r.ignite.value };
      return null;
    }
    await render(<Probe />);
    expect(seen).toEqual({ opacity: 0, scale: 0.6, ignite: 0 });
  });
});

describe('statLines', () => {
  test('agrupa de a tres por línea, como mucho dos líneas', () => {
    expect(statLines(STATS)).toEqual(['VEL 97 · REG 93 · TIR 91', 'PAS 88 · FÍS 84 · DEF 52']);
    expect(statLines([...STATS, 'EXTRA 1'])).toHaveLength(2);
    expect(statLines(['VEL 97'])).toEqual(['VEL 97']);
    expect(statLines([])).toEqual([]);
  });
});
