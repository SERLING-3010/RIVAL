// Las hazañas que ganó el DT (Sprint 34), en fila, con el diseño Pizarra de marco de madera.

import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { attributeStats } from '../../domain/attributeModels';
import { COACH_FEATS } from '../../domain/coachFeatModels';
import type { CoachCard } from '../../domain/coachModels';
import { sortFeats } from '../../domain/featModels';
import { PIZARRA_H, PIZARRA_W, PizarraFace } from './PizarraFace';

const WIDTH = 150;
const SCALE = WIDTH / PIZARRA_W;

export function CoachFeatGallery({ coach }: { coach: CoachCard }) {
  const earned = sortFeats(coach.feats).filter((f) => f.earned_at && COACH_FEATS[f.code]);
  if (earned.length === 0) return null;
  const stats = attributeStats(coach.attributes);
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Mis hazañas de DT ({earned.length})</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {earned.map((f) => {
          const look = COACH_FEATS[f.code]!;
          return (
            <View key={f.code} style={styles.slot}>
              <View style={styles.scaled}>
                <PizarraFace
                  id={f.code}
                  media={coach.media}
                  formation={coach.formation}
                  name={coach.display_name}
                  stats={stats}
                  frame={{ kind: 'wood' }}
                  accent={look.chalk}
                  emblem={look.emblem}
                  look={f.code}
                  tab={{ text: look.name.toUpperCase(), bg: look.chalk, ink: '#1E2A25' }}
                />
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8 },
  title: { color: '#EAF5EE', fontSize: 16, fontWeight: '800' },
  row: { gap: 10, paddingRight: 10 },
  slot: { width: WIDTH, height: PIZARRA_H * SCALE, overflow: 'hidden' },
  scaled: {
    position: 'absolute',
    width: PIZARRA_W,
    height: PIZARRA_H,
    left: (WIDTH - PIZARRA_W) / 2,
    top: (PIZARRA_H * SCALE - PIZARRA_H) / 2,
    transform: [{ scale: SCALE }],
  },
});
