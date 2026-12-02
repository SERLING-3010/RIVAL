// Prototipo Prodigios: los 16 sombreadores compilan en CanvasKit (7 fondos, 7 campos de partículas,
// marco y ráfaga) y las fichas de poder y de karma cambian la carta.
import { describe, expect, jest, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { POWER_ORDER, POWERS } from '../src/ui/prodigy/powers';
import { PRODIGY_SHADERS } from '../src/ui/prodigy/shaders';
import type { ProdigyShader } from '../src/ui/prodigy/shaders';
import { ProdigyDemoScreen } from '../src/ui/screens/ProdigyDemoScreen';

// «Reducir movimiento»: la carta usa la variante quieta (sin sensor ni reloj).
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { __esModule: true, ...actual, useReducedMotion: () => true };
});

const POWER_SKSL: [string, string][] = POWER_ORDER.flatMap((key): [string, string][] => [
  [`${key} fondo`, POWERS[key].background],
  [`${key} partículas`, POWERS[key].particles],
]);

describe('ProdigyDemoScreen', () => {
  test('hay 14 sombreadores de poder distintos', () => {
    expect(new Set(POWER_SKSL.map(([, sksl]) => sksl)).size).toBe(14);
  });

  test.each(POWER_SKSL)('el sombreador %s compila', (_name, sksl) => {
    expect(Skia.RuntimeEffect.Make(sksl)).not.toBeNull();
  });

  test.each(Object.keys(PRODIGY_SHADERS) as ProdigyShader[])('el sombreador compartido %s compila', (name) => {
    expect(Skia.RuntimeEffect.Make(PRODIGY_SHADERS[name])).not.toBeNull();
  });

  test('muestra la carta y las fichas Héroe / Villano cambian la etiqueta', async () => {
    await render(<ProdigyDemoScreen onBack={jest.fn()} />);
    expect(screen.getByText('Prueba: Prodigios')).toBeTruthy();
    expect(screen.getByText('Inclina el teléfono: la luz y las capas se mueven')).toBeTruthy();
    expect(screen.getByLabelText('Carta Voltaje, HÉROE')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Villano'));
    expect(screen.getByLabelText('Carta Voltaje, VILLANO')).toBeTruthy();
    await fireEvent.press(screen.getByText('Ver revelación'));
    await fireEvent.press(screen.getByLabelText('Héroe'));
    expect(screen.getByLabelText('Carta Voltaje, HÉROE')).toBeTruthy();
  });

  test('las fichas de poder cambian la carta y conservan el karma', async () => {
    await render(<ProdigyDemoScreen onBack={jest.fn()} />);
    await fireEvent.press(screen.getByLabelText('Villano'));
    for (const key of POWER_ORDER) {
      const { name } = POWERS[key];
      await fireEvent.press(screen.getByLabelText(name));
      expect(screen.getByLabelText(`Carta ${name}, VILLANO`)).toBeTruthy();
    }
    await fireEvent.press(screen.getByText('Ver revelación'));
    await fireEvent.press(screen.getByLabelText('Héroe'));
    expect(screen.getByLabelText('Carta Holograma, HÉROE')).toBeTruthy();
  });
});
