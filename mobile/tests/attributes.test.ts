// Atributos del jugador (Sprint 30). Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { attributeStats, frontOrder, progressText, validStars } from '../src/domain/attributeModels.ts';

const attrs = ['SPD', 'FIN', 'PAS', 'CTL', 'TKL', 'STR'].map((code, i) => ({ code, value: 70 + i, progress: 10 * i }));

test('el frente lleva los seis atributos en dos columnas', () => {
  assert.deepEqual(frontOrder([1, 2, 3, 4, 5, 6]), [1, 4, 2, 5, 3, 6]);
  assert.deepEqual(
    attributeStats(attrs).map((s) => `${s.value} ${s.label}`),
    ['70 SPD', '73 CTL', '71 FIN', '74 TKL', '72 PAS', '75 STR'],
  );
});

test('la barra dice cuánto falta para el siguiente punto', () => {
  assert.equal(progressText({ code: 'SPD', value: 54, progress: 42 }), '42 % para SPD 55');
  assert.equal(progressText({ code: 'SPD', value: 99, progress: 0 }), '0 % para SPD 99');
});

test('se califican seis atributos de 1 a 5 estrellas', () => {
  assert.equal(validStars([1, 2, 3, 4, 5, 3]), true);
  assert.equal(validStars([3, 3, 3, 3, 3]), false);
  assert.equal(validStars([0, 3, 3, 3, 3, 3]), false);
  assert.equal(validStars([3, 3, 3, 3, 3, 6]), false);
});
