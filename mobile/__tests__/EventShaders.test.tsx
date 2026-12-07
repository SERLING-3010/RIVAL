// Cartas de evento: los fondos animados en la GPU compilan en CanvasKit, uno por cada evento.
import { describe, expect, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';

import { EVENT_LOOK } from '../src/domain/eventModels';
import { EVENT_SHADERS } from '../src/ui/event/eventShaders';

describe('sombreadores de las cartas de evento', () => {
  test('cada evento tiene su sombreador', () => {
    expect(Object.keys(EVENT_SHADERS).sort()).toEqual(Object.keys(EVENT_LOOK).sort());
  });
  test.each(Object.entries(EVENT_SHADERS))('el sombreador de %s compila', (_code, shader) => {
    expect(Skia.RuntimeEffect.Make(shader.sksl)).not.toBeNull();
  });
});
