// Vitrina C99: la Carta 99 elegida se dibuja con la media de la ficha; si no se conoce, cae a la carta normal.
// El reverso lleva la lámina de la Carta 99 (carboncillo y marco) con letra dorada clara.
import { describe, expect, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import type { CardFaceData } from '../src/domain/cardModels';
import { ShowcaseFoil, showcaseInk } from '../src/ui/components/ShowcaseFoil';
import { ShowcaseFront } from '../src/ui/components/ShowcaseFront';

const face = { name: 'Ana Ruiz', media: 80, position: 'DEF', tier: 'BRONCE', stats: [] } as unknown as CardFaceData;

describe('vitrina C99', () => {
  test('la vitrina C99 dibuja la carta con la media de la ficha', async () => {
    await render(<ShowcaseFront face={face} showcase={{ kind: 'C99', ref: 'C99_LEON', event: null }} still />);
    expect(screen.getByLabelText('Carta 99 El León, media 80')).toBeTruthy();
  });

  test('una vitrina C99 desconocida cae a la carta normal', async () => {
    await render(<ShowcaseFront face={face} showcase={{ kind: 'C99', ref: 'C99_NO_EXISTE', event: null }} still />);
    expect(screen.queryByLabelText(/^Carta 99 /)).toBeNull();
    expect(screen.getByText('BRONCE')).toBeTruthy(); // la carta normal del nivel
  });

  test('el reverso de una C99 lleva su lámina sin silueta ni datos, y el contenido encima', async () => {
    await render(
      <ShowcaseFoil showcase={{ kind: 'C99', ref: 'C99_LEON', event: null }} tier="BRONCE">
        <Text>Ficha</Text>
      </ShowcaseFoil>,
    );
    expect(screen.queryByTestId('card99-back')).toBeNull(); // espera a medir su ancho
    await fireEvent(screen.getByTestId('card99-backdrop'), 'layout', { nativeEvent: { layout: { width: 270, height: 392 } } });
    expect(screen.getByTestId('card99-back')).toBeTruthy();
    expect(screen.queryByLabelText(/^Carta 99 /)).toBeNull();
    expect(screen.getByText('Ficha')).toBeTruthy();
  });

  test('la tinta del reverso C99 es dorada clara; una C99 desconocida usa la del nivel', () => {
    expect(showcaseInk({ kind: 'C99', ref: 'C99_LEON', event: null }, 'BRONCE')).toBe('#F2E6C4');
    expect(showcaseInk({ kind: 'C99', ref: 'C99_NO_EXISTE', event: null }, 'BRONCE')).toBe(showcaseInk(null, 'BRONCE'));
  });
});
