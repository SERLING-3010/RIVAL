// Carta del DT (Sprint 33). Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { CoachCard } from '../src/domain/coachModels.ts';
import { coachFace, coachFacts, formationLines } from '../src/domain/coachModels.ts';

const card = (over: Partial<CoachCard> = {}): CoachCard => ({
  user_id: 3,
  display_name: 'Carlos Ruiz',
  formation: '2-3-1',
  style: 'COUNTER',
  teams: ['Águilas del Prado'],
  media: 62,
  tier: 'BRONCE',
  attributes: ['WIN', 'ATK', 'DEF', 'DEV', 'LEA', 'ORG'].map((code, i) => ({
    code,
    value: 60 + i,
    progress: 0,
  })),
  calibration_left: 0,
  matches: 12,
  wins: 7,
  draws: 2,
  losses: 3,
  titles: 1,
  rating_average: 8.4,
  rating_votes: 9,
  feat_bonus: 0,
  feats: [],
  ...over,
});

test('la formación se dibuja con el arquero y sus líneas', () => {
  assert.deepEqual(formationLines('2-3-1'), [1, 2, 3, 1]);
  assert.deepEqual(formationLines('4-4-2'), [1, 4, 4, 2]);
  assert.deepEqual(formationLines(null), []);
  assert.deepEqual(formationLines('abc'), []);
});

test('el frente dice DT y lleva sus seis atributos', () => {
  const face = coachFace(card());
  assert.equal(face.position, 'DT');
  assert.equal(face.crest, 'ÁP');
  assert.deepEqual(
    face.stats.map((s) => s.label),
    ['WIN', 'DEV', 'ATK', 'LEA', 'DEF', 'ORG'],
  );
  assert.equal(coachFace(card({ teams: [] })).crest, '—');
});

test('los hechos del DT', () => {
  assert.deepEqual(
    coachFacts(card()).map((f) => `${f.value} ${f.label}`),
    ['12 MP', '7 W', '2 D', '3 L', '1 TTL', '8,4 RTG'],
  );
  assert.equal(coachFacts(card({ rating_average: null }))[5]?.value, '–');
});

test('las diez hazañas del DT tienen nombre, tiza y emblema; cada nivel su metal', async () => {
  const { COACH_FEATS, COACH_TIER_METAL, coachFeatName } = await import('../src/domain/coachFeatModels.ts');
  assert.equal(Object.keys(COACH_FEATS).length, 10);
  assert.ok(Object.keys(COACH_FEATS).every((code) => code.startsWith('DT_')));
  assert.equal(coachFeatName('DT_LIDER'), 'Líder del Vestuario');
  assert.deepEqual(Object.keys(COACH_TIER_METAL), ['BRONCE', 'PLATA', 'ORO', 'ORO_BRILLANTE']);
});
