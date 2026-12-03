// Fondo y efectos de cada carta (Sprint 35): los del lienzo. Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { TIER_CODES } from '../src/domain/cardTiers.ts';
import { TIER_FX } from '../src/domain/tierFx.ts';

test('cada nivel tiene fondo y efectos', () => {
  assert.deepEqual(Object.keys(TIER_FX).sort(), [...TIER_CODES].sort());
});

test('el Bronce no tiene ningún brillo ni efecto, como en el lienzo', () => {
  const bronce = TIER_FX.BRONCE;
  assert.deepEqual(
    [bronce.texture, bronce.sweep, bronce.holo, bronce.stars, bronce.pulse, bronce.shift, bronce.aurora, bronce.frame],
    [null, null, null, null, null, null, false, 'plain'],
  );
});

test('el brillo de cada nivel tiene el color y el ritmo del lienzo', () => {
  assert.deepEqual(TIER_FX.PLATA.sweep, ['rgba(255,255,255,0.45)', 5]);
  assert.deepEqual(TIER_FX.ORO.sweep, ['rgba(255,255,255,0.6)', 3.6]);
  assert.equal(TIER_FX.ORO_BRILLANTE.sweep, null); // el Oro brillante lleva tornasol, no brillo
  assert.equal(TIER_FX.ORO_BRILLANTE.holo?.opacity, 0.38);
  assert.deepEqual(TIER_FX.PAINITA.pulse, ['rgba(255,150,80,0.8)', 2.6]);
  assert.equal(TIER_FX.ELITE.aurora, true);
});
