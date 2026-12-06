// Cartas 99: el aura viva, el brillo holográfico y el oro del marco compilan en CanvasKit,
// y los caminos del marco se interpretan.
import { expect, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';

import { framePaths, GOLD_SHEEN_SKSL } from '../src/ui/cards99/frame';
import { AURA_SKSL, MOTIF_INDEX } from '../src/ui/cards99/shaders/aura';
import { HOLO_SKSL } from '../src/ui/cards99/shaders/holo';

test('los sombreadores compilan', () => {
  for (const sksl of [AURA_SKSL, HOLO_SKSL, GOLD_SHEEN_SKSL]) expect(Skia.RuntimeEffect.Make(sksl)).not.toBeNull();
});

test('el aura declara c0, c1, c2, motif, time, resolution y tilt; el brillo, la imagen', () => {
  const names = (s: string) => {
    const e = Skia.RuntimeEffect.Make(s)!;
    return Array.from({ length: e.getUniformCount() }, (_, i) => e.getUniformName(i));
  };
  expect(names(AURA_SKSL)).toEqual(expect.arrayContaining(['c0', 'c1', 'c2', 'motif', 'time', 'resolution', 'tilt']));
  expect(HOLO_SKSL).toMatch(/uniform shader image/);
  expect(Object.values(MOTIF_INDEX)).toEqual([0, 1, 2, 3, 4]);
});

test('ningún sombreador pide uniformes que la carta no entrega', () => {
  const names = (s: string) => {
    const e = Skia.RuntimeEffect.Make(s)!;
    return Array.from({ length: e.getUniformCount() }, (_, i) => e.getUniformName(i));
  };
  expect(names(AURA_SKSL).sort()).toEqual(['c0', 'c1', 'c2', 'motif', 'resolution', 'tilt', 'time']);
  expect(names(HOLO_SKSL).sort()).toEqual(['c2', 'resolution', 'tilt', 'time']);
  expect(names(GOLD_SHEEN_SKSL).sort()).toEqual(['resolution', 'tilt', 'time']);
});

test('el brillo pesa por el alfa de la silueta, no por la luminancia', () => {
  expect(HOLO_SKSL).toMatch(/image\.eval\(xy\)\.a/);
  expect(HOLO_SKSL).not.toContain('0.587');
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
