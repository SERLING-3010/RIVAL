// Las cartas de evento del jugador (Sprint 36), en fila, con su diseño y la foto de cuando las ganó.

import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PlayerCard } from '../../domain/managerModels';
import { EVENT_H, EVENT_W, EventCardFace } from './EventCardFace';

const WIDTH = 150;
const SCALE = WIDTH / EVENT_W;

export function EventGallery({ player }: { player: PlayerCard }) {
  const events = player.events ?? [];
  if (events.length === 0) return null;
  const name = player.card_name ?? player.display_name;
  const position = (player.position ?? '—').slice(0, 3).toUpperCase();
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Mis cartas de evento ({events.length})</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {events.map((e) => (
          <View key={e.id} style={styles.slot}>
            <View style={styles.scaled}>
              <EventCardFace card={e} player={name} position={position} />
            </View>
            <Text style={styles.label} numberOfLines={1}>
              {e.label}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8 },
  title: { color: '#EAF5EE', fontSize: 16, fontWeight: '800' },
  row: { gap: 10, paddingRight: 10 },
  slot: { width: WIDTH, height: EVENT_H * SCALE + 18, overflow: 'hidden' },
  scaled: {
    position: 'absolute',
    width: EVENT_W,
    height: EVENT_H,
    left: (WIDTH - EVENT_W) / 2,
    top: (EVENT_H * SCALE - EVENT_H) / 2,
    transform: [{ scale: SCALE }],
  },
  label: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    color: '#9DB8A8',
    fontSize: 11,
    textAlign: 'center',
  },
});
