import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { NewCardReveal } from '../src/ui/components/NewCardReveal';

describe('NewCardReveal', () => {
  test('sobre sellado: al tocar se revela la carta nueva y se cierra con ¡Vamos!', async () => {
    const done = jest.fn();
    await render(
      <NewCardReveal tier="RUBI" owner="tuya" onDone={done}>
        <Text>carta</Text>
      </NewCardReveal>,
    );
    expect(screen.getByText('¡SUBISTE DE CARTA!')).toBeTruthy();
    expect(screen.queryByText('carta')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Revelar la carta nueva'));
    expect(screen.getByText(/NUEVA CARTA/)).toBeTruthy();
    expect(screen.getByText('carta')).toBeTruthy();
    expect(screen.getByText('RARA')).toBeTruthy();
    expect(screen.getByText('Es tuya para siempre, aunque la media baje.')).toBeTruthy();
    await fireEvent.press(screen.getByText('¡Vamos!'));
    expect(done).toHaveBeenCalled();
  });

  test('sin carta nueva no muestra nada', async () => {
    await render(
      <NewCardReveal tier={null} owner="tuya" onDone={jest.fn()}>
        <Text>carta</Text>
      </NewCardReveal>,
    );
    expect(screen.queryByText('¡SUBISTE DE CARTA!')).toBeNull();
  });

  test('también revela una carta de hazaña o de evento (Sprint 36)', async () => {
    const done = jest.fn();
    await render(
      <NewCardReveal
        tier={null}
        info={{ title: 'Peak', color: '#FF3B3B', rarity: 'CARTA DE HAZAÑA · +2' }}
        owner="tuya"
        onDone={done}
      >
        <Text>carta</Text>
      </NewCardReveal>,
    );
    expect(screen.getByText('¡GANASTE UNA CARTA!')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Revelar la carta nueva'));
    expect(screen.getByText('CARTA DE HAZAÑA · +2')).toBeTruthy();
  });
});
