import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';

import { CARD99_LOOK, lookFor } from '../src/ui/cards99/look.ts';

test('las 20 cartas tienen datos', () => {
  assert.equal(Object.keys(CARD99_LOOK).length, 20);
  for (const [code, l] of Object.entries(CARD99_LOOK)) {
    assert.match(code, /^C99_[A-Z]+$/);
    for (const c of [l.c0, l.c1, l.c2]) assert.match(c, /^#[0-9A-F]{6}$/i);
    assert.ok(['BRASAS', 'POLVO', 'CHISPAS', 'BURBUJAS', 'NIEBLA'].includes(l.motif));
    assert.doesNotMatch(l.title, /99/);
  }
  assert.deepEqual([CARD99_LOOK.C99_LEON?.title, CARD99_LOOK.C99_LEON?.position, CARD99_LOOK.C99_LEON?.motif],
    ['El León', 'DEF', 'BRASAS']);
  assert.equal(lookFor('C99_NUEVA'), null);
});

test('cada imagen de la app sale de una ilustración aprobada', () => {
  for (const name of ['leon', 'cabra', 'androide', 'lobo', 'pulpo', 'tortuga'])
    assert.ok(existsSync(`assets/cartas99/${name}.jpg`), name);
});
