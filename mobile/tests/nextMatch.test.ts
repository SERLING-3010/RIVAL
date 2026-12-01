import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { NextMatch } from '../src/domain/nextMatchModels.ts';
import { modalityLabel, nextMatchHeading } from '../src/domain/nextMatchModels.ts';

const team = (id: number, name: string) => ({
  id, name, sport_code: 'FOOTBALL', modality_code: 'F5', city: 'Galapa', neighborhood: 'Centro', member_count: 5,
  has_coach: false,
});

const match = (over: Partial<NextMatch> = {}): NextMatch => ({
  contract_id: 1, host: team(10, 'Chuchuwaza'), guest: team(20, 'Rivales'), my_team_id: 10,
  kickoff_at: '2026-12-05T13:00:00Z', place_note: 'Canchas de Prueba', live_phase: null, ...over,
});

test('el título cambia cuando el partido se está jugando', () => {
  assert.equal(nextMatchHeading(match()), 'Próximo partido');
  assert.equal(nextMatchHeading(match({ live_phase: 'HALF_TIME' })), 'En vivo ahora');
});

test('la modalidad se lee como «Fútbol 5»', () => {
  assert.equal(modalityLabel('F5'), 'Fútbol 5');
  assert.equal(modalityLabel('F11'), 'Fútbol 11');
  assert.equal(modalityLabel('FUTSAL'), 'FUTSAL');
});
