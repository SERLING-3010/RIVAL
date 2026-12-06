import { describe, expect, test } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { Card99Face } from '../src/ui/cards99/Card99Face';

describe('cara completa de las Cartas 99', () => {
  test('muestra media, sigla, 99, título y CARTA 99', async () => {
    const s = await render(<Card99Face code="C99_LEON" title="El León" position="DEF" media={91} />);
    for (const t of ['91', 'DEF', '99', 'EL LEÓN', 'CARTA 99']) expect(s.getByText(t)).toBeTruthy();
    expect(s.getByLabelText('Carta 99 El León, media 91')).toBeTruthy();
  });
  test('sin media no dibuja 0 ni null', async () => {
    const s = await render(<Card99Face code="C99_LEON" title="El León" position="DEF" media={null} />);
    expect(s.queryByText('0')).toBeNull();
    expect(s.queryByText('null')).toBeNull();
    expect(s.getByLabelText('Carta 99 El León')).toBeTruthy();
  });
  test('título largo en una sola línea a ancho chico', async () => {
    const s = await render(
      <Card99Face code="C99_TORTUGA" title="La Tortuga Guerrera" position="FWD" media={93} width={150} />,
    );
    expect(s.getByText('LA TORTUGA GUERRERA').props.numberOfLines).toBe(1);
  });
  test('sin arte no dibuja nada', async () => {
    const s = await render(<Card99Face code="C99_NUEVA" title="Nueva" position="FWD" media={90} />);
    expect(s.toJSON()).toBeNull();
  });
  test('el 99 de la insignia tiene su línea base en y 58 del SVG', async () => {
    const s = await render(<Card99Face code="C99_LEON" title="El León" position="DEF" media={91} />);
    const style = StyleSheet.flatten(s.getByText('99').props.style) as { top: number };
    expect(style.top).toBeCloseTo(58 - 22 * 0.8, 5); // top = baseline - tamaño * 0.8, con k = 1
  });
});
