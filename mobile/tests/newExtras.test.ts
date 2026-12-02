// Cartas nuevas de hazañas, eventos y DT (Sprint 36). Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { EventCard } from '../src/domain/eventModels.ts';
import type { FeatCard } from '../src/domain/featModels.ts';
import type { EarnedProdigy } from '../src/domain/prodigyModels.ts';
import {
  coachItems,
  extraKey,
  markAllSeen,
  nextToReveal,
  playerItems,
  revealShowcase,
} from '../src/domain/newExtras.ts';

const feat = (code: string, earned_at: string | null): FeatCard => ({
  code,
  bonus: 1,
  goal: '',
  current: 1,
  target: 1,
  earned_at,
});
const event = (id: number, earned_at: string): EventCard => ({
  id,
  code: 'DUELO',
  label: 'Águilas vs Bravos',
  city: 'B',
  media: 50,
  attributes: [],
  facts: {},
  earned_at,
});

test('primero se revela el evento más reciente; después, las hazañas', () => {
  const items = playerItems(
    [feat('MURALLA', '2026-11-20T00:00:00Z'), feat('PEAK', null), feat('DT_MURO', '2026-11-21T00:00:00Z')],
    [event(1, '2026-11-10T00:00:00Z'), event(2, '2026-11-28T00:00:00Z')],
  );
  assert.deepEqual(
    items.map((i) => i.id),
    ['EVENT.2', 'EVENT.1', 'FEAT.MURALLA'],
  ); // la del DT va en su carta
  assert.equal(nextToReveal(items, [])?.id, 'EVENT.2');
  assert.equal(nextToReveal(items, ['EVENT.2', 'EVENT.1'])?.title, 'Muralla');
  assert.equal(nextToReveal(items, markAllSeen(items, [])), null);
  assert.deepEqual(revealShowcase(items[0]!), { kind: 'EVENT', ref: '2', event: items[0]!.event });
});

test('las hazañas del DT se revelan en su carta de DT', () => {
  const items = coachItems([feat('DT_MURO', '2026-11-21T00:00:00Z'), feat('PEAK', '2026-11-21T00:00:00Z')]);
  assert.deepEqual(
    items.map((i) => `${i.id} ${i.title}`),
    ['DT.DT_MURO Muro Táctico'],
  );
  assert.equal(extraKey('coach', 4, 9), 'rival.seen.coachx.9.4');
});

const prodigy = (code: string, earned_side: 'HEROE' | 'VILLANO' | null): EarnedProdigy => ({
  code: code as EarnedProdigy['code'],
  title: 'Neón',
  earned_at: '2026-12-01T00:00:00Z',
  earned_side,
});

test('los Prodigios recién ganados van primero y dicen el karma con que se ganaron', () => {
  const items = playerItems([feat('PEAK', '2026-11-20T00:00:00Z')], [], [prodigy('PRODIGIO_NEON', 'VILLANO')], 'HEROE');
  assert.deepEqual(
    items.map((i) => `${i.id} ${i.kind}`),
    ['PRODIGY.PRODIGIO_NEON PRODIGY', 'FEAT.PEAK FEAT'],
  );
  assert.equal(items[0]!.title, 'Neón');
  assert.equal(items[0]!.rarity, 'CARTA PRODIGIO · GANADA COMO VILLANO');
  // se dibuja en el color del karma actual
  assert.deepEqual(revealShowcase(items[0]!), { kind: 'PRODIGY', ref: 'PRODIGIO_NEON', event: null, karma: 'HEROE' });
});

test('sin karma actual, el Prodigio se dibuja con el lado con que se ganó (y sin dato, Héroe)', () => {
  const [villain] = playerItems([], [], [prodigy('PRODIGIO_NEON', 'VILLANO')], null);
  assert.equal(revealShowcase(villain!).karma, 'VILLANO');
  const [old] = playerItems([], [], [prodigy('PRODIGIO_BRASA', null)], null);
  assert.equal(old!.rarity, 'CARTA PRODIGIO');
  assert.equal(revealShowcase(old!).karma, 'HEROE');
});
