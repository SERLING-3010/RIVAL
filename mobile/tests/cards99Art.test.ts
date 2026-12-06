// Pruebas del arte generado de las Cartas 99. Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CARD99_ART, hasArt } from '../src/ui/cards99/art/index.ts';

test('hay arte para las 20 cartas', () => {
  assert.equal(Object.keys(CARD99_ART).length, 20);
  for (const code of ['C99_GIGANTE', 'C99_PULPO', 'C99_ANGEL', 'C99_LEON', 'C99_TORTUGA', 'C99_LOBO'])
    assert.ok(hasArt(code), code);
  assert.equal(hasArt('C99_NUEVA'), false);
});

test('cada carta trae paleta válida y al menos 3 capas', () => {
  for (const art of Object.values(CARD99_ART)) {
    for (const c of [art.top, art.bottom, art.glow]) assert.match(c, /^#[0-9A-F]{6}$/i);
    assert.ok(art.layers.length >= 3, art.code);
    assert.ok(art.octaves >= 1 && art.freq[0] > 0);
    for (const l of art.layers) {
      assert.doesNotMatch(l.d + (l.fill ?? '') + (l.stroke ?? ''), /url\(|NaN|undefined/);
      assert.ok(l.fill !== null || (l.stroke !== null && l.strokeWidth > 0), `${art.code}: capa invisible`);
    }
  }
});

test('León: paleta y primera capa tal como en el SVG aprobado', () => {
  const a = CARD99_ART.C99_LEON!;
  assert.deepEqual([a.title, a.position], ['El León', 'DEF']);
  assert.deepEqual([a.top, a.bottom, a.glow], ['#3A2204', '#C7861C', '#FFD36B']);
  assert.deepEqual(a.tint, [1, 0.85, 0.4]);
  assert.deepEqual(a.freq, [0.03, 0.03]);
  assert.equal(a.octaves, 4);
  assert.equal(a.layers[0]?.fill, '#1E1102');
});

test('un camino con trazo y sin fill se rellena de negro, como en SVG', () => {
  // León: <path d=… stroke="#1E1102" stroke-width="2"/> sin fill
  assert.ok(CARD99_ART.C99_LEON!.layers.some((l) => l.fill === '#000000' && l.stroke === '#1E1102'));
});

test('los grupos heredan relleno, opacidad y transformación', () => {
  const angel = CARD99_ART.C99_ANGEL!; // ala derecha = <g transform="translate(280 0) scale(-1 1)">
  assert.ok(angel.layers.some((l) => l.matrix?.join() === '-1,0,0,1,280,0'));
  const rino = CARD99_ART.C99_RINOCERONTE!; // <g fill="#F0D9B5" opacity=".2">
  assert.ok(rino.layers.some((l) => l.fill === '#F0D9B5' && Math.abs(l.opacity - 0.2) < 1e-6));
  assert.deepEqual(CARD99_ART.C99_METRONOMO!.freq, [0.012, 0.18]);
});
