// Pruebas de asistencias, arquero y atajadas en la planilla.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { lineupFromForm } from '../src/domain/managerRules.ts';

const blank = { assists: '', saves: '', penaltiesSaved: '' };

test('planilla válida: el arquero queda marcado y lleva sus atajadas', () => {
  const r = lineupFromForm([1, 2], { 1: '1' }, 2, {}, { 1: { ...blank, assists: '1' }, 2: { ...blank, saves: '7', penaltiesSaved: '1' } }, 2);
  assert.deepEqual(r, {
    ok: true,
    players: [
      { user_id: 1, goals: 1, kinds: [], assists: 1, saves: 0, penalties_saved: 0, goalkeeper: false },
      { user_id: 2, goals: 0, kinds: [], assists: 0, saves: 7, penalties_saved: 1, goalkeeper: true },
    ],
  });
});

test('solo el arquero puede tener atajadas ni penales atajados', () => {
  const error = 'Solo el arquero puede tener atajadas.';
  assert.deepEqual(lineupFromForm([1, 2], {}, 2, {}, { 1: { ...blank, saves: '3' } }, 2), { ok: false, error });
  assert.deepEqual(lineupFromForm([1], {}, 2, {}, { 1: { ...blank, penaltiesSaved: '1' } }), { ok: false, error });
});

test('las asistencias no superan los goles de los compañeros', () => {
  const error = 'Hay más asistencias que goles de tus compañeros.';
  assert.deepEqual(lineupFromForm([1, 2], { 1: '2' }, 2, {}, { 1: { ...blank, assists: '1' } }), { ok: false, error });
  assert.deepEqual(lineupFromForm([1, 2], {}, 1, {}, { 1: { ...blank, assists: '1' }, 2: { ...blank, assists: '1' } }), { ok: false, error });
  assert.equal(lineupFromForm([1, 2], { 1: '1' }, 1, {}, { 2: { ...blank, assists: '1' } }).ok, true);
});

test('rangos: atajadas 0 a 60, penales 0 a 10, asistencias 0 a 999', () => {
  const saves = lineupFromForm([1], {}, 0, {}, { 1: { ...blank, saves: '61' } }, 1);
  assert.deepEqual(saves, { ok: false, error: 'Las atajadas son un número de 0 a 60.' });
  const pens = lineupFromForm([1], {}, 0, {}, { 1: { ...blank, penaltiesSaved: '11' } }, 1);
  assert.deepEqual(pens, { ok: false, error: 'Los penales atajados son un número de 0 a 10.' });
  assert.equal(lineupFromForm([1], {}, 0, {}, { 1: { ...blank, assists: 'x' } }).ok, false);
});

test('un arquero que no jugó se ignora', () => {
  const r = lineupFromForm([1], {}, 0, {}, {}, 9);
  assert.equal(r.ok && r.players[0]?.goalkeeper, false);
});
