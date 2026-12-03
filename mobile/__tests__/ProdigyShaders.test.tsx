// Cartas Prodigio: los 16 sombreadores compilan en CanvasKit (7 fondos, 7 campos de partículas,
// marco y ráfaga de la revelación).
import { describe, expect, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';

import { POWER_ORDER, POWERS } from '../src/ui/prodigy/powers';
import { PRODIGY_SHADERS } from '../src/ui/prodigy/shaders';
import type { ProdigyShader } from '../src/ui/prodigy/shaders';

const POWER_SKSL: [string, string][] = POWER_ORDER.flatMap((key): [string, string][] => [
  [`${key} fondo`, POWERS[key].background],
  [`${key} partículas`, POWERS[key].particles],
]);

describe('sombreadores Prodigio', () => {
  test('hay 14 sombreadores de poder distintos', () => {
    expect(new Set(POWER_SKSL.map(([, sksl]) => sksl)).size).toBe(14);
  });

  test.each(POWER_SKSL)('el sombreador %s compila', (_name, sksl) => {
    expect(Skia.RuntimeEffect.Make(sksl)).not.toBeNull();
  });

  test.each(Object.keys(PRODIGY_SHADERS) as ProdigyShader[])('el sombreador compartido %s compila', (name) => {
    expect(Skia.RuntimeEffect.Make(PRODIGY_SHADERS[name])).not.toBeNull();
  });
});
