import { describe, expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import { LegendCanvas } from '../src/ui/legend/LegendCanvas';
import { cardPath } from '../src/ui/legend/cardPath';
import { hexToVec4, colorUniforms } from '../src/ui/legend/uniforms';

// «Reducir movimiento» activado: el tiempo queda fijo en 2,5 s.
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { ...actual, useReducedMotion: () => true };
});

const MINIMAL = `
uniform float time;
uniform float2 resolution;
uniform half4 c0;
half4 main(float2 xy) { return c0 * half(0.5 + 0.5 * sin(time)); }
`;

type Node = { type?: unknown; props?: Record<string, unknown>; children?: unknown[] };

// Busca el nodo del sombreador (skShader) y devuelve el valor actual de sus uniformes.
const shaderUniforms = (node: unknown): unknown => {
  if (node === null || typeof node !== 'object') return undefined;
  const n = node as Node;
  if (n.type === 'skShader') return (n.props?.uniforms as { value: unknown }).value;
  for (const child of n.children ?? []) {
    const found = shaderUniforms(child);
    if (found !== undefined) return found;
  }
  return undefined;
};

describe('LegendCanvas', () => {
  test('renders still with reduce motion', async () => {
    await render(
      <LegendCanvas sksl={MINIMAL} width={140} height={200} colors={['#ff6a00', '#ffd000']} />,
    );
    expect(screen.getByLabelText('Lámina animada')).toBeTruthy();
    expect(screen.queryByTestId('legend-canvas-fallback')).toBeNull();
    expect(shaderUniforms(screen.root)).toEqual({
      time: 2.5,
      resolution: [140, 200],
      c0: [1, 106 / 255, 0, 1],
      c1: [1, 208 / 255, 0, 1],
      c2: [1, 208 / 255, 0, 1],
    });
  });

  test('un sombreador inválido se dibuja como relleno liso', async () => {
    await render(<LegendCanvas sksl="esto no compila" width={140} height={200} colors={['#123456']} />);
    expect(screen.getByTestId('legend-canvas-fallback')).toBeTruthy();
  });

  test('convierte colores hex a vec4 RGBA 0–1 y rellena hasta c2', () => {
    expect(hexToVec4('#ff0000')).toEqual([1, 0, 0, 1]);
    expect(hexToVec4('#00ff0080')[3]).toBeCloseTo(128 / 255);
    expect(hexToVec4('nada')).toEqual([0, 0, 0, 1]);
    const u = colorUniforms(['#ffffff']);
    expect(u.c0).toEqual([1, 1, 1, 1]);
    expect(u.c2).toEqual([1, 1, 1, 1]);
  });

  test('escala la silueta de la carta al tamaño pedido', () => {
    expect(cardPath(280, 400)).toBe(
      'M40 10 H240 L270 40 V300 Q270 330 240 345 L140 392 L40 345 Q10 330 10 300 V40 Z',
    );
    expect(cardPath(140, 200)).toContain('M20 5 H120');
  });
});
