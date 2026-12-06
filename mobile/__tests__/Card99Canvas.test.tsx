import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';
import { render, screen } from '@testing-library/react-native';

import { CARD99_ART } from '../src/ui/cards99/art';
import { artPaths } from '../src/ui/cards99/artPaths';
import { Card99Canvas, GLOW } from '../src/ui/cards99/Card99Canvas';
import { TEXTURE_SKSL, textureUniforms } from '../src/ui/cards99/textureShader';

// El objeto real del módulo (no la copia del import de espacio de nombres): ahí miraría el lienzo.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const skiaModule = require('@shopify/react-native-skia') as typeof import('@shopify/react-native-skia');
const mockClock = jest.spyOn(skiaModule, 'useClock');

afterEach(() => {
  mockClock.mockClear();
});

describe('lienzo quieto de las Cartas 99', () => {
  test('el sombreador de textura compila', () => {
    expect(Skia.RuntimeEffect.Make(TEXTURE_SKSL)).not.toBeNull();
  });

  test('las 20 cartas se dibujan sin reloj', async () => {
    const arts = Object.values(CARD99_ART);
    expect(arts).toHaveLength(20);
    for (const art of arts) {
      await render(<Card99Canvas art={art} width={150} height={214} />);
      expect(screen.getByTestId('card99-canvas')).toBeTruthy();
    }
    expect(mockClock).not.toHaveBeenCalled();
  });

  test('los caminos se interpretan una sola vez por carta', () => {
    // No depende del orden: si otra prueba ya llenó la caché, la primera llamada hace 0 interpretaciones.
    const spy = jest.spyOn(Skia.Path, 'MakeFromSVGString');
    const leon = CARD99_ART.C99_LEON!;
    const first = artPaths(leon);
    const afterFirst = spy.mock.calls.length;
    expect(afterFirst).toBeLessThanOrEqual(leon.layers.length);
    const second = artPaths(leon);
    expect(spy).toHaveBeenCalledTimes(afterFirst);
    expect(second).toBe(first);
    expect(first).toHaveLength(leon.layers.length);
    expect(first.map((e) => e.layer)).toEqual(leon.layers);
    spy.mockRestore();
  });

  test('textureUniforms lleva tint, frecuencia y octavas del arte', () => {
    const art = CARD99_ART.C99_METRONOMO!;
    const u = textureUniforms(art, 280, 400);
    expect(u.freq).toEqual([0.012, 0.18]);
    expect(u.octaves).toBe(3);
    expect(u.resolution).toEqual([280, 400]);
    expect(u.tint).toEqual([...art.tint, 1]);
    expect(u.seed).toBe(art.seed);
  });

  test('el brillo es la elipse del SVG (r .55 en objectBoundingBox de 280 × 400)', () => {
    expect(GLOW.cx).toBeCloseTo(140);
    expect(GLOW.cy).toBeCloseTo(180);
    expect(GLOW.rx).toBeCloseTo(154);
    expect(GLOW.ry).toBeCloseTo(220);
  });

  test('sin sombreador se pinta el resto, sin textura', async () => {
    const make = jest.spyOn(Skia.RuntimeEffect, 'Make').mockReturnValue(null);
    await render(<Card99Canvas art={CARD99_ART.C99_LEON!} width={150} height={214} />);
    expect(screen.getByTestId('card99-canvas-notexture')).toBeTruthy();
    make.mockRestore();
  });
});
