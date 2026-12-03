// Cartas de nivel: los fondos animados en la GPU compilan en CanvasKit.
import { describe, expect, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';

import { TIER_SHADERS } from '../src/ui/tier/tierShaders';

describe('sombreadores de las cartas de nivel', () => {
  test.each(Object.entries(TIER_SHADERS))('el sombreador de %s compila', (_tier, shader) => {
    expect(Skia.RuntimeEffect.Make(shader?.sksl ?? '')).not.toBeNull();
  });
});
