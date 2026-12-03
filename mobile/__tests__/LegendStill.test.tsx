import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { render } from '@testing-library/react-native';

import type { CardFaceData } from '../src/domain/cardModels';
import type { SquadCard } from '../src/domain/squadModels';
import { LegendCanvas } from '../src/ui/legend/LegendCanvas';
import { MiniCard } from '../src/ui/components/MiniCard';
import { ShowcaseFront } from '../src/ui/components/ShowcaseFront';

// El objeto real del módulo (no la copia del import de espacio de nombres): ahí mira LegendCanvas.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const skiaModule = require('@shopify/react-native-skia') as typeof import('@shopify/react-native-skia');
const mockClock = jest.spyOn(skiaModule, 'useClock');
// Con movimiento normal: lo único que debe frenar el reloj es `still`.
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { ...actual, useReducedMotion: () => false };
});

const SKSL = 'uniform float time; half4 main(float2 xy) { return half4(0.5 + 0.5 * sin(time)); }';
const face: CardFaceData = { media: 80, position: 'DEL', crest: 'CH', tier: 'ORO', name: 'Ana', stats: [] };
const legend = { kind: 'LEGEND' as const, ref: 'LEYENDA_FUEGO', event: null };
const squadCard: SquadCard = {
  user_id: 1, display_name: 'Ana', position: 'Delantero', role: 'PLAYER', media: 80, tier: 'ORO', matches: 1,
  goals: 1, wins: 1, rating_average: null, hat_tricks: 0, badges: 0, attributes: [], showcase: legend,
};

afterEach(() => {
  mockClock.mockClear();
});

describe('lienzos de leyenda quietos', () => {
  test('LegendCanvas still no se suscribe al reloj', async () => {
    await render(<LegendCanvas sksl={SKSL} width={100} height={140} colors={['#fff']} still />);
    expect(mockClock).not.toHaveBeenCalled();
  });

  test('LegendCanvas animado sí usa el reloj', async () => {
    await render(<LegendCanvas sksl={SKSL} width={100} height={140} colors={['#fff']} />);
    expect(mockClock).toHaveBeenCalled();
  });

  test('ShowcaseFront still (vistas previas) no usa el reloj; sin still sí', async () => {
    await render(<ShowcaseFront face={face} showcase={legend} still />);
    expect(mockClock).not.toHaveBeenCalled();
    await render(<ShowcaseFront face={face} showcase={legend} />);
    expect(mockClock).toHaveBeenCalled();
  });

  test('la MiniCard de la plantilla dibuja la leyenda quieta', async () => {
    await render(<MiniCard card={squadCard} teamName="Chu" onOpen={jest.fn()} />);
    expect(mockClock).not.toHaveBeenCalled();
  });
});
