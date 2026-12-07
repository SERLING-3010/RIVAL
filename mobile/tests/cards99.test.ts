// Pruebas de las Cartas 99. Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Card99, Position99 } from '../src/domain/cards99Models.ts';
import { card99FaceName, card99Lines, POSITION_ABBR, titleFontSize } from '../src/domain/cards99Face.ts';
import { CARD99_LOOK } from '../src/ui/cards99/look.ts';
import { groupByPosition, POSITION_LABEL } from '../src/domain/cards99Models.ts';
import type { PlayerCard } from '../src/domain/managerModels.ts';
import { showcaseOptions } from '../src/domain/showcaseModels.ts';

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

test('sigla por posición', () => {
  assert.deepEqual(POSITION_ABBR, { GK: 'POR', DEF: 'DEF', MID: 'MED', FWD: 'DEL' });
});

test('con los valores de la carta (22 → 12, ancho 180) todos los nombres caben dentro del marco', () => {
  for (const look of Object.values(CARD99_LOOK)) {
    const w = (size: number) => card99FaceName(look.title).length * size * 0.55; // letra condensada
    const size = titleFontSize(w, 180, 22, 12);
    assert.ok(size >= 12 && w(size) <= 180, look.title);
  }
});

test('titleFontSize, con sus valores por omisión (ancho 180, 22 → 12), achica hasta que cabe', () => {
  const w = (chars: number) => (size: number) => chars * size * 0.62;
  assert.equal(titleFontSize(w(7)), 22); // 7 letras ya caben a 22
  assert.ok(w(19)(titleFontSize(w(19))) <= 180); // 19 letras se achican
  assert.equal(titleFontSize(() => 999), 12); // nunca menos que el mínimo
});

test('el nombre de la carta va sin artículo; la Cabra dice GOAT y la Tortuga, SAMURÁI', () => {
  assert.equal(card99FaceName('El León'), 'LEÓN');
  assert.equal(card99FaceName('La Bestia'), 'BESTIA');
  assert.equal(card99FaceName('El Francotirador'), 'FRANCOTIRADOR');
  assert.equal(card99FaceName('La Cabra'), 'GOAT');
  assert.equal(card99FaceName('La Tortuga Guerrera'), 'SAMURÁI');
  assert.equal(card99FaceName('Elena'), 'ELENA'); // «El» solo cuenta como palabra suelta
  for (const look of Object.values(CARD99_LOOK)) assert.ok(!/^(EL|LA|LOS|LAS) /.test(card99FaceName(look.title)), look.title);
});

test('las líneas de la carta nunca llevan 99 y la media nula no deja línea', () => {
  for (const look of Object.values(CARD99_LOOK)) {
    const lines = card99Lines({ title: look.title, position: look.position, media: 91 });
    assert.deepEqual(lines, ['91', POSITION_ABBR[look.position], card99FaceName(look.title)]);
    assert.ok(lines.every((l) => !/99/.test(l)), look.title);
    const noMedia = card99Lines({ title: look.title, position: look.position, media: null });
    assert.deepEqual(noMedia, [POSITION_ABBR[look.position], card99FaceName(look.title)]);
  }
});

test('la vitrina ofrece solo las Cartas 99 ganadas', () => {
  const player = { card: { tier: 'BRONCE', specials: [], feats: [] }, events: [] } as unknown as PlayerCard;
  const cards = [
    { ...card('C99_LEON', 'DEF'), title: 'El León', earned_at: '2026-12-01T10:00:00Z' },
    card('C99_LOBO', 'FWD'),
  ];
  const options = showcaseOptions(player, [], [], 'HEROE', cards).filter((o) => o.kind === 'C99');
  assert.deepEqual(options.map((o) => [o.ref, o.title]), [['C99_LEON', 'El León']]);
  assert.deepEqual(options[0]?.showcase, { kind: 'C99', ref: 'C99_LEON', event: null });
  assert.equal(showcaseOptions(player).some((o) => o.kind === 'C99'), false);
});
