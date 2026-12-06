// Pruebas de las Cartas 99. Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Card99, Position99 } from '../src/domain/cards99Models.ts';
import { POSITION_ABBR, titleFontSize, titleSize } from '../src/domain/cards99Face.ts';
import { groupByPosition, POSITION_LABEL } from '../src/domain/cards99Models.ts';

const card = (code: string, position: Position99): Card99 => ({
  code,
  title: code,
  position,
  eligible: true,
  earned_at: null,
  goals: [],
});

test('groupByPosition arma 3, 4, 5 y 8 cartas por posición', () => {
  const counts: [Position99, number][] = [['GK', 3], ['DEF', 4], ['MID', 5], ['FWD', 8]];
  const cards = counts.flatMap(([p, n]) => Array.from({ length: n }, (_, i) => card(`${p}${i}`, p)));
  const groups = groupByPosition(cards.reverse());
  assert.deepEqual(groups.map((g) => g.cards.length), [3, 4, 5, 8]);
  assert.deepEqual(groups.map((g) => g.label), ['Arqueros', 'Defensas', 'Medios', 'Delanteros']);
  assert.deepEqual(groups[0]?.cards.map((c) => c.code), ['GK2', 'GK1', 'GK0']); // conserva el orden recibido
  assert.equal(POSITION_LABEL.GK, 'Arqueros');
});

test('sigla por posición y tamaño del título según el largo', () => {
  assert.deepEqual(POSITION_ABBR, { GK: 'POR', DEF: 'DEF', MID: 'MED', FWD: 'DEL' });
  assert.equal(titleSize('El León'), 30);
  assert.equal(titleSize('El Arquitecto'), 26);
  assert.equal(titleSize('El Francotirador'), 22);
  assert.equal(titleSize('La Tortuga Guerrera'), 19);
});

test('titleFontSize achica hasta que cabe en 200', () => {
  const w = (chars: number) => (size: number) => chars * size * 0.62;
  assert.equal(titleFontSize(w(7)), 22); // EL LEÓN
  assert.ok(w(19)(titleFontSize(w(19))) <= 200); // LA TORTUGA GUERRERA
  assert.equal(titleFontSize(() => 999), 12); // nunca menos que el mínimo
});
