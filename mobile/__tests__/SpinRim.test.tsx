import { describe, expect, test } from '@jest/globals';

import { conicAt } from '../src/ui/components/SpinRim';

describe('SpinRim', () => {
  const colors = ['#FF0000', '#0000FF', '#FF0000'];

  test('el cónico empieza y termina en el mismo color', () => {
    expect(conicAt(colors, 0)).toBe('rgb(255,0,0)');
    expect(conicAt(colors, 1)).toBe('rgb(255,0,0)');
  });

  test('a mitad de la vuelta toma el color del medio y entre dos colores los mezcla', () => {
    expect(conicAt(colors, 0.5)).toBe('rgb(0,0,255)');
    expect(conicAt(colors, 0.25)).toBe('rgb(128,0,128)');
  });
});
