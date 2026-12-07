import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

import { SPECIAL_CODES } from '../src/domain/cardTiers';
import type { PlayerCard } from '../src/domain/managerModels';
import { CardBack } from '../src/ui/components/CardBack';
import { PlayerCardScreen } from '../src/ui/screens/PlayerCardScreen';
import { team } from './fixtures';

const card: PlayerCard = {
  user_id: 7,
  display_name: 'Andrés Mejía',
  position: 'Delantero',
  sports: ['FOOTBALL'],
  teams: [team(1, 'Chuchuwaza')],
  matches: 24,
  goals: 18,
  wins: 14,
  draws: 4,
  losses: 6,
  rating_average: 8.1,
  rating_votes: 19,
  card: {
    media: 77,
    tier: 'ORO',
    next_tier: 'ORO_BRILLANTE',
    media_to_next: 3,
    display_tier: 'RUBI',
    market_value: 1480,
    specials: SPECIAL_CODES.map((code) => ({
      code,
      min_media: 75,
      earned_at: code === 'RUBI' ? '2026-11-25T12:00:00Z' : null,
      goals: [
        {
          label: code === 'ESMERALDA' ? '3 tripletes' : 'hazaña',
          current: code === 'ESMERALDA' ? 1 : 0,
          target: 3,
        },
      ],
    })),
    hat_tricks: 2,
    check_ins: 5,
    attribute_kind: 'FWD',
    attributes: [
      { code: 'SPD', value: 82, progress: 42 },
      { code: 'FIN', value: 79, progress: 61 },
      { code: 'PAS', value: 74, progress: 18 },
      { code: 'CTL', value: 80, progress: 77 },
      { code: 'TKL', value: 41, progress: 9 },
      { code: 'STR', value: 70, progress: 55 },
    ],
    calibration_left: 0,
    feat_bonus: 0,
    feats: [
      {
        code: 'MURALLA',
        bonus: 1,
        goal: 'Portería a 0 en 5 partidos seguidos',
        current: 3,
        target: 5,
        earned_at: null,
      },
      { code: 'PEAK', bonus: 2, goal: 'Peak', current: 15, target: 15, earned_at: '2026-11-28T10:00:00Z' },
    ],
    recent: ['W', 'L'],
    badges: ['Goleador'],
  },
};

describe('PlayerCardScreen', () => {
  test('muestra la carta con datos reales y se voltea al tocarla', async () => {
    const onBadges = jest.fn();
    await render(
      <PlayerCardScreen
        controller={{ state: { kind: 'success', data: card }, handleReload: jest.fn() }}
        onReport={jest.fn()}
        onBadges={onBadges}
        onBack={jest.fn()}
        newCard={{ reveal: null, handleDone: jest.fn() }}
      />,
    );
    expect(screen.getAllByText('77').length).toBeGreaterThan(1); // la carta y su hazaña
    expect(screen.getByText('Faltan 3 de media para Oro brillante')).toBeTruthy();
    expect(screen.getByText('RUBÍ')).toBeTruthy(); // la carta se dibuja con su mejor especial
    expect(screen.getByText('· 3 tripletes: 1 / 3')).toBeTruthy();
    expect(screen.getByText('≈ 1.480 monedas')).toBeTruthy();
    expect(screen.getByText('1 de 15')).toBeTruthy();
    expect(screen.getByLabelText('Rubí: conseguida')).toBeTruthy();
    expect(screen.getByLabelText('Diamante: bloqueada')).toBeTruthy();
    const flip = screen.getByLabelText('Carta de Andrés Mejía, media 77. Toca para ver la ficha completa.');
    await fireEvent.press(flip);
    expect(screen.getByLabelText('Ficha completa. Toca para ver el frente de la carta.')).toBeTruthy();
    expect(screen.getByText('RTG')).toBeTruthy(); // Sprint 30: el reverso lleva los hechos
    expect(screen.getByText('3 de 5')).toBeTruthy(); // Sprint 31: avance de «Muralla»
    expect(screen.getByLabelText('Carta de hazaña Peak de Andrés Mejía, media 77')).toBeTruthy(); // ganada
    expect(screen.getByLabelText('Velocidad 82, 42 % para SPD 83')).toBeTruthy(); // barra del atributo
    await fireEvent.press(screen.getByText('Insignias'));
    expect(onBadges).toHaveBeenCalledWith(7, 'Andrés Mejía');
  });

  test('con una Carta 99 en la vitrina, el reverso va apretado y los resultados en el negro de la silueta', async () => {
    const flat = (st: unknown): ViewStyle & TextStyle => StyleSheet.flatten(st as StyleProp<ViewStyle & TextStyle>) ?? {};
    await render(<CardBack player={{ ...card, showcase: { kind: 'C99', ref: 'C99_LEON', event: null } }} />);
    // La «G» del resultado (no la de los hechos): la que va en una caja de resultado de alto fijo.
    const result = () => screen.getAllByText('G').find((g) => flat(g.parent?.props.style).height !== undefined);
    const win = result();
    expect(flat(win?.parent?.props.style).backgroundColor).toBe('#0A0703');
    expect(flat(win?.props.style).color).toBe('#F2E6C4');
    expect(flat(screen.getByText('ÚLTIMOS PARTIDOS').props.style).fontSize).toBe(8);
    await render(<CardBack player={card} />);
    expect(flat(result()?.parent?.props.style).backgroundColor).toBe('#2BD46B');
  });
});
