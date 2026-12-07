// Una carta 99 de la cuadrícula: la lámina quieta a 150 de ancho y debajo su estado.
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Card99 } from '../../domain/cards99Models';
import { goalsDone } from '../../domain/cards99Models';
import { formatDay } from '../../domain/dateTime';
import { font } from '../theme';
import { Card99Card } from './Card99Card';

export const TILE_W = 150;

interface Props {
  card: Card99;
  media: number | null;
  own: boolean;
  open: boolean;
  onPress: () => void;
}

// Ganada: plena; de su posición y sin ganar: apagada; de otra posición: casi borrada.
const opacityOf = (c: Card99): number => (c.earned_at ? 1 : c.eligible ? 0.55 : 0.3);

export function Card99Tile({ card, media, own, open, onPress }: Props) {
  const count = `${goalsDone(card)} de ${card.goals.length}`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${card.title}, ${count}`}
      accessibilityState={{ expanded: open }}
      style={styles.tile}
    >
      <View style={{ opacity: opacityOf(card) }}>
        <Card99Card code={card.code} title={card.title} position={card.position} media={media} width={TILE_W} />
      </View>
      <Text style={styles.count}>{count}</Text>
      {card.earned_at ? <Text style={styles.note}>{`Ganada el ${formatDay(card.earned_at)}`}</Text> : null}
      {!card.eligible ? <Text style={styles.note}>{own ? 'No es de tu posición' : 'No es de su posición'}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { width: TILE_W, gap: 2 },
  count: { color: '#EAF5EE', fontSize: font.small },
  note: { color: '#9DB8A8', fontSize: font.small },
});
