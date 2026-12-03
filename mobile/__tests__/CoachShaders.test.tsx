// Cartas del DT (Pizarra): los fondos animados en la GPU compilan, uno por nivel y por hazaña del DT.
import { describe, expect, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';

import { BASE_CODES } from '../src/domain/cardTiers';
import { COACH_FEATS } from '../src/domain/coachFeatModels';
import { COACH_SHADERS } from '../src/ui/coach/coachShaders';

describe('sombreadores de las cartas del DT', () => {
  test('cada nivel y cada hazaña del DT tiene su sombreador', () => {
    const codes = [...BASE_CODES, ...Object.keys(COACH_FEATS)].sort();
    expect(Object.keys(COACH_SHADERS).sort()).toEqual(codes);
  });
  test.each(Object.entries(COACH_SHADERS))('el sombreador de %s compila', (_code, shader) => {
    expect(Skia.RuntimeEffect.Make(shader.sksl)).not.toBeNull();
  });
});
