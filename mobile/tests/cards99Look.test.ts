import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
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

test('cada carta tiene su silueta en la app', () => {
  const src = readFileSync('src/ui/cards99/images.ts', 'utf8');
  for (const code of Object.keys(CARD99_LOOK)) {
    const name = code.slice(4).toLowerCase();
    assert.ok(src.includes(`${code}: require('../../../assets/cartas99/${name}.png')`), code);
    assert.ok(existsSync(`assets/cartas99/${name}.png`), name);
  }
  assert.equal(readdirSync('assets/cartas99').filter((f) => f.endsWith('.jpg')).length, 0);
});

test('el Coloso es una carta clara con figura negra', () => {
  assert.equal(CARD99_LOOK.C99_COLOSO?.c0, '#1E1D1A');
  assert.equal(CARD99_LOOK.C99_COLOSO?.c2, '#E4E1DA');
});

test('el fondo de cada silueta es transparente en las cuatro esquinas', async () => {
  const Jimp = createRequire(import.meta.url)('jimp-compact');
  for (const f of readdirSync('assets/cartas99').filter((n) => n.endsWith('.png'))) {
    const { bitmap } = await Jimp.read(`assets/cartas99/${f}`);
    for (const { x, y } of [{ x: 0, y: 0 }, { x: bitmap.width - 1, y: 0 }, { x: 0, y: bitmap.height - 1 }, { x: bitmap.width - 1, y: bitmap.height - 1 }])
      assert.equal(bitmap.data[(y * bitmap.width + x) * 4 + 3], 0, `${f} ${x},${y}`);
  }
});
