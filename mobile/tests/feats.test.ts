// Cartas de hazaña (Sprint 31). Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { FeatCard } from '../src/domain/featModels.ts';
import { bonusText, FEAT_NAME, featName, featStatus, sortFeats } from '../src/domain/featModels.ts';

const feat = (code: string, current: number, target: number, earned_at: string | null = null): FeatCard => ({
  code,
  bonus: 1,
  goal: 'meta',
  current,
  target,
  earned_at,
});

test('las treinta cartas tienen nombre', () => {
  assert.equal(Object.keys(FEAT_NAME).length, 30);
  assert.equal(featName('MANIATICO'), 'Maniático del Fútbol');
  assert.equal(featName('OTRA'), 'OTRA');
});

test('ganadas primero, después las más avanzadas', () => {
  const sorted = sortFeats([
    feat('A', 1, 10),
    feat('B', 4, 5),
    feat('C', 5, 5, '2026-11-20T00:00:00Z'),
    feat('D', 1, 1, '2026-11-28T00:00:00Z'),
  ]);
  assert.deepEqual(
    sorted.map((f) => f.code),
    ['D', 'C', 'B', 'A'],
  );
  assert.equal(featStatus(sorted[0]!), 'Ganada');
  assert.equal(featStatus(sorted[2]!), '4 de 5');
  assert.equal(bonusText(4), 'Ventaja +4 de +10');
});

test('cada carta tiene su diseño, de una de las tres familias', async () => {
  const { FEAT_LOOK } = await import('../src/domain/featLooks.ts');
  assert.deepEqual(Object.keys(FEAT_LOOK).sort(), Object.keys(FEAT_NAME).sort());
  const families = Object.values(FEAT_LOOK).map((l) => l.family);
  assert.deepEqual(
    ['LUZ', 'METAL', 'LAMINA'].map((f) => families.filter((x) => x === f).length),
    [12, 12, 6],
  );
  assert.ok(Object.values(FEAT_LOOK).every((l) => Boolean(l.emblem) !== Boolean(l.text)));
});
