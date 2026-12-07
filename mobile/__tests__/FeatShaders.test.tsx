// Cartas de hazaña: los fondos animados en la GPU compilan en CanvasKit, uno por cada hazaña de jugador.
import { describe, expect, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';

import { FEAT_LOOK } from '../src/domain/featLooks';
import { FEAT_SHADERS } from '../src/ui/feat/featShaders';

describe('sombreadores de las cartas de hazaña', () => {
  test('cada hazaña tiene su sombreador', () => {
    expect(Object.keys(FEAT_SHADERS).sort()).toEqual(Object.keys(FEAT_LOOK).sort());
  });
  test.each(Object.entries(FEAT_SHADERS))('el sombreador de %s compila', (_code, shader) => {
    expect(Skia.RuntimeEffect.Make(shader.sksl)).not.toBeNull();
  });
});
