import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { CardFaceData } from '../src/domain/cardModels';
import type { Legend, LegendCode } from '../src/domain/legendModels';
import { LEGEND_LOOK } from '../src/domain/legendModels';
import type { Loader } from '../src/controllers/useLoader';
import { ShowcaseFront } from '../src/ui/components/ShowcaseFront';
import { LegendsScreen } from '../src/ui/screens/LegendsScreen';

jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { ...actual, useReducedMotion: () => true };
});

const face: CardFaceData = {
  media: 82,
  position: 'DEL',
  crest: 'CH',
  tier: 'ORO',
  name: 'Ana Ruiz',
  stats: [{ value: '90', label: 'SPD' }, { value: '88', label: 'FIN' }],
};

const CODES = Object.keys(LEGEND_LOOK) as LegendCode[];

function legend(code: LegendCode, over: Partial<Legend> = {}): Legend {
  return {
    code,
    title: LEGEND_LOOK[code].title,
    earned_at: null,
    eligible: true,
    goals: Array.from({ length: 10 }, (_, i) => ({
      title: `Objetivo ${code} ${i + 1}`,
      live: i === 0,
      current: 0,
      target: 3,
      done: false,
    })),
    ...over,
  };
}

const loader = (list: Legend[]): Loader<Legend[]> => ({
  state: { kind: 'success', data: list },
  handleReload: jest.fn(),
});

describe('LegendsScreen', () => {
  test('muestra las 8 láminas con «0 de 10»', async () => {
    await render(<LegendsScreen controller={loader(CODES.map((c) => legend(c)))} face={face} onBack={jest.fn()} />);
    expect(screen.getAllByText('0 de 10')).toHaveLength(8);
    expect(screen.getAllByTestId('legend-card')).toHaveLength(8);
  });

  test('al tocar En Llamas aparecen sus 10 objetivos', async () => {
    await render(<LegendsScreen controller={loader(CODES.map((c) => legend(c)))} face={face} onBack={jest.fn()} />);
    expect(screen.queryByText('Objetivo LEYENDA_FUEGO 1')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Ver objetivos de En Llamas'));
    for (let i = 1; i <= 10; i += 1) expect(screen.getByText(`Objetivo LEYENDA_FUEGO ${i}`)).toBeTruthy();
    expect(screen.getAllByText('en vivo')).toHaveLength(1);
  });

  test('una ganada muestra «Ganada» y Titán avisa que no es para todos', async () => {
    const list = CODES.map((c) =>
      c === 'LEYENDA_FUEGO'
        ? legend(c, { earned_at: '2026-11-28T22:30:00Z', goals: legend(c).goals.map((g) => ({ ...g, current: 3, done: true })) })
        : c === 'LEYENDA_TITAN'
          ? legend(c, { eligible: false })
          : legend(c),
    );
    await render(<LegendsScreen controller={loader(list)} face={face} onBack={jest.fn()} />);
    expect(screen.getByText(/Ganada el/)).toBeTruthy();
    expect(screen.getByText('10 de 10')).toBeTruthy();
    expect(screen.getByText('Solo para arqueros y defensas')).toBeTruthy();
  });
});

describe('vitrina LEGEND', () => {
  test('la carta de vitrina de una leyenda dibuja la lámina de leyenda, también en Bajo Cero', async () => {
    await render(<ShowcaseFront face={face} showcase={{ kind: 'LEGEND', ref: 'LEYENDA_HIELO', event: null }} />);
    expect(screen.getByText('BAJO CERO')).toBeTruthy();
    expect(screen.getByText('Ana Ruiz')).toBeTruthy();
  });
});
