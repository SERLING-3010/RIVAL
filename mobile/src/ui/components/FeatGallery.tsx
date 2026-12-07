// Las cartas de hazaña ganadas (Sprint 31), en fila, con su diseño. Las que faltan van en FeatList.

import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { attributeStats } from '../../domain/attributeModels';
import type { PlayerCard } from '../../domain/managerModels';
import { sortFeats } from '../../domain/featModels';
import { FEAT_H, FEAT_W, FeatCardFace } from './FeatCardFace';

const WIDTH = 150;
const SCALE = WIDTH / FEAT_W;

export function FeatGallery({ player }: { player: PlayerCard }) {
  const earned = sortFeats(player.card.feats).filter((f) => f.earned_at);
  if (earned.length === 0) return null;
  const position = (player.position ?? '—').slice(0, 3).toUpperCase();
  const stats = attributeStats(player.card.attributes);
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Mis cartas de hazaña ({earned.length})</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {earned.map((f) => (
          <View key={f.code} style={styles.slot}>
            <View style={styles.scaled}>
              <FeatCardFace
                code={f.code}
                player={player.display_name}
                media={player.card.media}
                position={position}
                stats={stats}
              />
            </View>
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
  slot: { width: WIDTH, height: FEAT_H * SCALE, overflow: 'hidden' },
  scaled: {
    position: 'absolute',
    width: FEAT_W,
    height: FEAT_H,
    left: (WIDTH - FEAT_W) / 2,
    top: (FEAT_H * SCALE - FEAT_H) / 2,
    transform: [{ scale: SCALE }],
  },
});
