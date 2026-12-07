import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import { Card99Card } from '../src/ui/cards99/Card99Card';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const skiaModule = require('@shopify/react-native-skia') as typeof import('@shopify/react-native-skia');
const mockClock = jest.spyOn(skiaModule, 'useClock');
const mockSensor = jest.fn();
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return {
    ...actual,
    __esModule: true,
    useAnimatedSensor: (...args: unknown[]) => {
      mockSensor();
      return (actual.useAnimatedSensor as (...a: unknown[]) => unknown)(...args);
    },
  };
});

afterEach(() => {
  mockClock.mockClear();
  mockSensor.mockClear();
});

const base = { code: 'C99_LEON', title: 'El León', position: 'DEF' as const, media: 91 };

describe('Carta 99', () => {
  test('es fija: no usa reloj ni sensor', async () => {
    await render(<Card99Card {...base} width={300} />);
    expect(mockClock).not.toHaveBeenCalled();
    expect(mockSensor).not.toHaveBeenCalled();
  });

  test('etiqueta con y sin media', async () => {
    await render(<Card99Card {...base} />);
    expect(screen.getByLabelText('Carta 99 El León, media 91')).toBeTruthy();
    await render(<Card99Card {...base} media={null} />);
    expect(screen.getByLabelText('Carta 99 El León')).toBeTruthy();
  });

  test('sin ilustración ni datos igual se dibuja', async () => {
    await render(<Card99Card code="C99_NUEVA" title="La Nueva" position="MID" media={null} />);
    expect(screen.getByLabelText('Carta 99 La Nueva')).toBeTruthy();
    await render(<Card99Card code="C99_GIGANTE" title="El Gigante" position="GK" media={80} />);
    expect(screen.getByLabelText('Carta 99 El Gigante, media 80')).toBeTruthy();
  });
});
