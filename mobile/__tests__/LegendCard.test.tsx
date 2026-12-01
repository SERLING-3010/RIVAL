import { describe, expect, jest, test } from '@jest/globals';
import { Skia } from '@shopify/react-native-skia';
import { render, screen } from '@testing-library/react-native';

import type { LegendCode } from '../src/domain/legendModels';
import { LEGEND_LOOK } from '../src/domain/legendModels';
import { LegendCard } from '../src/ui/legend/LegendCard';
import { LEGEND_SHADERS } from '../src/ui/legend/shaders';

// «Reducir movimiento» activado: el tiempo queda fijo y el render es estable.
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { ...actual, useReducedMotion: () => true };
});

const CODES = Object.keys(LEGEND_LOOK) as LegendCode[];
const UNIFORMS = ['time', 'resolution', 'c0', 'c1', 'c2'];

describe('LegendCard', () => {
  test.each(CODES)('%s se dibuja con su título, lema y textos', async (code) => {
    const look = LEGEND_LOOK[code];
    await render(
      <LegendCard code={code} media={91} position="DEL" name="Ana Ruiz" attributes={['94 SPD · 95 FIN', '88 PAS']} />,
    );
    expect(screen.getByText(look.title.toUpperCase())).toBeTruthy();
    expect(screen.getByText(look.tag)).toBeTruthy();
    expect(screen.getByText('91')).toBeTruthy();
    expect(screen.getByText('DEL')).toBeTruthy();
    expect(screen.getByText('Ana Ruiz')).toBeTruthy();
    expect(screen.getByText('88 PAS')).toBeTruthy();
    // Si el sombreador no compilara, el lienzo mostraría el relleno liso.
    expect(screen.queryByTestId('legend-canvas-fallback')).toBeNull();
  });

  test.each(CODES)('el sombreador de %s compila con los uniformes de la convención', (code) => {
    const effect = Skia.RuntimeEffect.Make(LEGEND_SHADERS[code].sksl);
    expect(effect).not.toBeNull();
    const names = Array.from({ length: effect?.getUniformCount() ?? 0 }, (_, i) => effect?.getUniformName(i));
    expect(names).toEqual(UNIFORMS);
    expect(LEGEND_SHADERS[code].colors).toHaveLength(3);
  });

  test('ancho opcional: conserva la proporción 280×400', async () => {
    await render(<LegendCard code="LEYENDA_HIELO" media={88} position="DEF" name="Leo" attributes={[]} width={140} />);
    expect(screen.getByTestId('legend-card').props.style).toEqual(
      expect.arrayContaining([{ width: 140, height: 200 }]),
    );
  });
});
