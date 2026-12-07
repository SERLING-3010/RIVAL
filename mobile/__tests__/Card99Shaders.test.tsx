// Cartas 99: el fondo de carboncillo y el oro del marco compilan en CanvasKit, son fijos
// (sin tiempo ni inclinación en el carboncillo) y los caminos del marco se interpretan.
import { expect, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';

import { framePaths, GOLD_SHEEN_SKSL } from '../src/ui/cards99/frame';
import { CHARCOAL_SKSL } from '../src/ui/cards99/shaders/charcoal';

const names = (s: string) => {
  const e = Skia.RuntimeEffect.Make(s)!;
  return Array.from({ length: e.getUniformCount() }, (_, i) => e.getUniformName(i));
};

test('los sombreadores compilan', () => {
  for (const sksl of [CHARCOAL_SKSL, GOLD_SHEEN_SKSL]) expect(Skia.RuntimeEffect.Make(sksl)).not.toBeNull();
});

test('el carboncillo solo pide resolución y c0: nada que lo anime', () => {
  expect(names(CHARCOAL_SKSL).sort()).toEqual(['c0', 'resolution']);
  expect(names(GOLD_SHEEN_SKSL).sort()).toEqual(['resolution', 'tilt', 'time']);
});

test('los caminos del marco se interpretan', () => {
  const f = framePaths();
  for (const d of [f.outer, f.inner, f.ornaments]) expect(Skia.Path.MakeFromSVGString(d)).not.toBeNull();
});

test('el marco interior queda dentro del exterior y los adornos caben en la carta', () => {
  const f = framePaths();
  const outer = Skia.Path.MakeFromSVGString(f.outer)!.computeTightBounds();
  const inner = Skia.Path.MakeFromSVGString(f.inner)!.computeTightBounds();
  const orn = Skia.Path.MakeFromSVGString(f.ornaments)!.computeTightBounds();
  expect(inner.x).toBeCloseTo(outer.x + 9, 0);
  expect(inner.y).toBeCloseTo(outer.y + 9, 0);
  expect(inner.x + inner.width).toBeCloseTo(outer.x + outer.width - 9, 0);
  expect(orn.x).toBeGreaterThanOrEqual(0);
  expect(orn.x + orn.width).toBeLessThanOrEqual(280);
  expect(orn.y + orn.height).toBeLessThanOrEqual(400);
});
