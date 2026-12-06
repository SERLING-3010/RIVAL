import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import { CARD99_LOOK } from '../src/ui/cards99/look';
import { Card99Card } from '../src/ui/cards99/Card99Card';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const skiaModule = require('@shopify/react-native-skia') as typeof import('@shopify/react-native-skia');
const mockClock = jest.spyOn(skiaModule, 'useClock');
const mockReduced = jest.fn<() => boolean>(() => false);
const mockSensor = jest.fn();
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return {
    ...actual,
    __esModule: true,
    useReducedMotion: () => mockReduced(),
    useAnimatedSensor: (...args: unknown[]) => {
      mockSensor();
      return (actual.useAnimatedSensor as (...a: unknown[]) => unknown)(...args);
    },
  };
});

afterEach(() => {
  mockClock.mockClear();
  mockSensor.mockClear();
  mockReduced.mockReturnValue(false);
});

const base = { code: 'C99_LEON', title: 'El León', position: 'DEF' as const, media: 91 };

describe('Carta 99', () => {
  test('la carta quieta no usa reloj ni sensor', async () => {
    await render(<Card99Card {...base} still />);
    expect(mockClock).not.toHaveBeenCalled();
    expect(mockSensor).not.toHaveBeenCalled();
  });

  test('con reducir movimiento la carta grande queda quieta', async () => {
    mockReduced.mockReturnValue(true);
    await render(<Card99Card {...base} />);
    expect(mockClock).not.toHaveBeenCalled();
    expect(mockSensor).not.toHaveBeenCalled();
  });

  test('la carta viva usa reloj y sensor', async () => {
    await render(<Card99Card {...base} />);
    expect(mockClock).toHaveBeenCalled();
    expect(mockSensor).toHaveBeenCalled();
  });

  test('etiqueta con y sin media', async () => {
    await render(<Card99Card {...base} still />);
    expect(screen.getByLabelText('Carta 99 El León, media 91')).toBeTruthy();
    await render(<Card99Card {...base} media={null} still />);
    expect(screen.getByLabelText('Carta 99 El León')).toBeTruthy();
  });

  test('sin ilustración ni datos igual se dibuja', async () => {
    await render(<Card99Card code="C99_NUEVA" title="La Nueva" position="MID" media={null} still />);
    await render(<Card99Card code="C99_GIGANTE" title="El Gigante" position="GK" media={80} still />);
    expect(screen.getByLabelText('Carta 99 El Gigante, media 80')).toBeTruthy();
  });

  test('no aparece ningún 99 en el texto', async () => {
    for (const [code, look] of Object.entries(CARD99_LOOK)) {
      await render(<Card99Card code={code} title={look.title} position={look.position} media={90} still />);
    }
    expect(screen.queryByText(/99/)).toBeNull();
  });
});
