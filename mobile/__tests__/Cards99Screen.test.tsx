// Pantalla «Cartas 99»: apertura, posiciones y objetivos.
import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Loader } from '../src/controllers/useLoader';
import type { Card99, Cards99Page, Position99 } from '../src/domain/cards99Models';
import { Cards99PreviewScreen } from '../src/ui/screens/Cards99PreviewScreen';
import { Cards99Screen } from '../src/ui/screens/Cards99Screen';

const card = (code: string, title: string, position: Position99, over: Partial<Card99> = {}): Card99 => ({
  code,
  title,
  position,
  eligible: true,
  earned_at: null,
  goals: Array.from({ length: 10 }, (_, i) => ({
    title: `Objetivo ${title} ${i + 1}`,
    current: i < 3 ? 2 : 0,
    target: 2,
    done: i < 3,
  })),
  ...over,
});

const page = (unlocked_at: string | null): Cards99Page => ({
  unlocked_at,
  min_media: 90,
  cards: [
    card('CABRA', 'La Cabra', 'GK'),
    card('MURO', 'El Muro', 'DEF', { eligible: false, earned_at: '2026-12-01T10:00:00Z' }),
  ],
});

const show = async (p: Cards99Page, own = true, media: number | null = 87) => {
  const controller: Loader<Cards99Page> = { state: { kind: 'success', data: p }, handleReload: jest.fn() };
  return render(<Cards99Screen controller={controller} media={media} own={own} onBack={jest.fn()} />);
};

// eslint-disable-next-line @typescript-eslint/no-require-imports
const skiaModule = require('@shopify/react-native-skia') as typeof import('@shopify/react-native-skia');
const mockClock = jest.spyOn(skiaModule, 'useClock');
jest.mock('react-native-reanimated', () => {
  const actual: Record<string, unknown> = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, useReducedMotion: () => false };
});

describe('Cards99Screen', () => {
  test('sin apertura dice la media que falta', async () => {
    await show(page(null));
    expect(screen.getByText('Se abren cuando tu media llega a 90. Tu media: 87.')).toBeTruthy();
  });

  test('sin apertura en la ficha ajena no muestra la media', async () => {
    await show(page(null), false);
    expect(screen.getByText('Se abren cuando llega a media 90.')).toBeTruthy();
  });

  test('con apertura marca las cartas de otra posición y las ganadas', async () => {
    await show(page('2026-11-20T10:00:00Z'));
    expect(screen.getByText(/^Abiertas desde el .*Los objetivos cuentan desde ese día\.$/)).toBeTruthy();
    expect(screen.getAllByText('No es de tu posición')).toHaveLength(1);
    expect(screen.getByText(/^Ganada el /)).toBeTruthy();
    expect(screen.getByLabelText('La Cabra, 3 de 10')).toBeTruthy();
  });

  test('al tocar «La Cabra» se ven sus 10 objetivos', async () => {
    await show(page('2026-11-20T10:00:00Z'));
    expect(screen.queryByText('Objetivo La Cabra 1')).toBeNull();
    await fireEvent.press(screen.getByLabelText('La Cabra, 3 de 10'));
    expect(screen.getAllByText(/^(✓ )?Objetivo La Cabra \d+$/)).toHaveLength(10);
    expect(screen.getAllByText('2/2')).toHaveLength(3);
  });

  test('en la ficha ajena dice «No es de su posición»', async () => {
    await show(page('2026-11-20T10:00:00Z'), false);
    expect(screen.getByText('No es de su posición')).toBeTruthy();
    expect(screen.queryByText('No es de tu posición')).toBeNull();
  });

  test('sin la media (cargando) no dice «Tu media»', async () => {
    await show(page(null), true, null);
    expect(screen.getByText('Se abren cuando tu media llega a 90.')).toBeTruthy();
    expect(screen.queryByText(/Tu media/)).toBeNull();
  });

  test('con apertura las fechas llevan día, mes y año', async () => {
    await show(page('2026-11-20T10:00:00Z'));
    expect(screen.getByText('Abiertas desde el 20 nov 2026. Los objetivos cuentan desde ese día.')).toBeTruthy();
    expect(screen.getByText('Ganada el 1 dic 2026')).toBeTruthy();
  });

  test('tocar de nuevo una carta abierta la cierra', async () => {
    await show(page('2026-11-20T10:00:00Z'));
    await fireEvent.press(screen.getByLabelText('La Cabra, 3 de 10'));
    expect(screen.getByText(/Objetivo La Cabra 4$/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('La Cabra, 3 de 10'));
    expect(screen.queryByText(/Objetivo La Cabra 4$/)).toBeNull();
  });

  test('cada carta de la cuadrícula está quieta y muestra su estado', async () => {
    mockClock.mockClear();
    await show(page('2026-11-20T10:00:00Z'));
    expect(mockClock).not.toHaveBeenCalled();
    expect(screen.getAllByLabelText(/^Carta 99 /)).toHaveLength(2);
    expect(screen.getAllByText('3 de 10')).toHaveLength(2);
    expect(screen.getByText('No es de tu posición')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('La Cabra, 3 de 10'));
    expect(mockClock).not.toHaveBeenCalled(); // tampoco con una abierta
  });

  test('al abrir una carta se muestra una sola grande', async () => {
    await show(page('2026-11-20T10:00:00Z'));
    expect(screen.getAllByLabelText('Carta 99 La Cabra, media 87')).toHaveLength(1);
    await fireEvent.press(screen.getByLabelText('La Cabra, 3 de 10'));
    expect(screen.getAllByLabelText('Carta 99 La Cabra, media 87')).toHaveLength(2); // la de la cuadrícula y la grande
    expect(screen.getAllByText(/^(✓ )?Objetivo La Cabra \d+$/)).toHaveLength(10);
    await fireEvent.press(screen.getByLabelText('El Muro, 3 de 10'));
    expect(screen.getAllByLabelText('Carta 99 La Cabra, media 87')).toHaveLength(1);
    expect(screen.getAllByLabelText('Carta 99 El Muro, media 87')).toHaveLength(2);
    expect(screen.queryByText(/Objetivo La Cabra/)).toBeNull(); // solo una abierta
  });

  test('con onPreview muestra «Ver las 20 (prueba)» y lo llama al tocar', async () => {
    const onPreview = jest.fn();
    const controller: Loader<Cards99Page> = { state: { kind: 'success', data: page(null) }, handleReload: jest.fn() };
    await render(<Cards99Screen controller={controller} media={87} onBack={jest.fn()} onPreview={onPreview} />);
    await fireEvent.press(screen.getByText('Ver las 20 (prueba)'));
    expect(onPreview).toHaveBeenCalledTimes(1);
  });

  test('sin onPreview no muestra el botón de prueba', async () => {
    await show(page(null));
    expect(screen.queryByText('Ver las 20 (prueba)')).toBeNull();
  });
});

describe('Cards99PreviewScreen', () => {
  test('muestra las 20 cartas con su media de muestra', async () => {
    await render(<Cards99PreviewScreen onBack={jest.fn()} />);
    expect(screen.getAllByLabelText(/^Carta 99 /)).toHaveLength(20);
    expect(screen.getByLabelText('Carta 99 El Lobo, media 93')).toBeTruthy();
  });

  test('al tocar El Lobo la carta grande pasa a ser El Lobo', async () => {
    await render(<Cards99PreviewScreen onBack={jest.fn()} />);
    expect(screen.getByTestId('cards99-big', { includeHiddenElements: true }).props.accessibilityHint).not.toBe('El Lobo');
    await fireEvent.press(screen.getByLabelText('Carta 99 El Lobo, media 93'));
    expect(screen.getByTestId('cards99-big', { includeHiddenElements: true }).props.accessibilityHint).toBe('El Lobo');
  });

  test('ninguna carta llama a useClock: todas son fijas', async () => {
    mockClock.mockClear();
    await render(<Cards99PreviewScreen onBack={jest.fn()} />);
    expect(mockClock).not.toHaveBeenCalled();
  });
});
