// Vitrina C99: la Carta 99 elegida se dibuja con la media de la ficha; si no se conoce, cae a la carta normal.
import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import type { CardFaceData } from '../src/domain/cardModels';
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
});
