// Reverso de la carta pequeña: misma lámina que el frente, con posición, partidos, goles, victorias y nivel.

import { StyleSheet, Text, View } from 'react-native';

import { TIERS } from '../../domain/cardTiers';
import type { SquadCard } from '../../domain/squadModels';
import { ShowcaseFoil, showcaseInk } from './ShowcaseFoil';

export function MiniCardBack({ card }: { card: SquadCard }) {
  const ink = showcaseInk(card.showcase, card.tier);
  const text = { color: ink };
  const soft = { color: ink, opacity: 0.8 };
  return (
    <ShowcaseFoil showcase={card.showcase} tier={card.tier} frameWidth={1.5} style={styles.face}>
      <Text style={[styles.pos, text]} numberOfLines={1}>
        {(card.position ?? 'Sin posición').toUpperCase()}
      </Text>
      {[
        [card.matches, 'MP'],
        [card.goals, 'G'],
        [card.wins, 'W'],
      ].map(([value, label]) => (
        <View key={label} style={styles.row}>
          <Text style={[styles.value, text]}>{value}</Text>
          <Text style={[styles.label, soft]}>{label}</Text>
        </View>
      ))}
      <Text style={[styles.tier, text]} numberOfLines={2}>
        {TIERS[card.tier].label.toUpperCase()}
      </Text>
    </ShowcaseFoil>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center', gap: 3, padding: 5 },
  pos: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5, maxWidth: 70 },
  // Sprint 35: número y sigla en columnas fijas, para que las tres líneas queden alineadas.
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  value: { width: 22, fontSize: 13, fontWeight: '900', textAlign: 'right' },
  label: { width: 22, fontSize: 10, fontWeight: '700', textAlign: 'left' },
  tier: { fontSize: 8, fontWeight: '900', letterSpacing: 1, textAlign: 'center' },
});
