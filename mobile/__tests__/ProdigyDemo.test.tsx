// Prototipo Prodigio Voltaje: los sombreadores compilan en CanvasKit y las fichas de karma cambian la carta.
import { describe, expect, jest, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { PRODIGY_SHADERS } from '../src/ui/prodigy/shaders';
import type { ProdigyShader } from '../src/ui/prodigy/shaders';
import { ProdigyDemoScreen } from '../src/ui/screens/ProdigyDemoScreen';

// «Reducir movimiento»: la carta usa la variante quieta (sin sensor ni reloj).
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { __esModule: true, ...actual, useReducedMotion: () => true };
});

describe('ProdigyDemoScreen', () => {
  test.each(Object.keys(PRODIGY_SHADERS) as ProdigyShader[])('el sombreador %s compila', (name) => {
    expect(Skia.RuntimeEffect.Make(PRODIGY_SHADERS[name])).not.toBeNull();
  });

  test('muestra la carta y las fichas Héroe / Villano cambian la etiqueta', async () => {
    await render(<ProdigyDemoScreen onBack={jest.fn()} />);
    expect(screen.getByText('Prueba: Prodigio Voltaje')).toBeTruthy();
    expect(screen.getByText('Inclina el teléfono: la luz y las capas se mueven')).toBeTruthy();
    expect(screen.getByLabelText('Carta Voltaje, HÉROE')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Villano'));
    expect(screen.getByLabelText('Carta Voltaje, VILLANO')).toBeTruthy();
    await fireEvent.press(screen.getByText('Ver revelación'));
    await fireEvent.press(screen.getByLabelText('Héroe'));
    expect(screen.getByLabelText('Carta Voltaje, HÉROE')).toBeTruthy();
  });
});
