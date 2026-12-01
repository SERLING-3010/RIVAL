// Una lámina en la lista: su carta, «n de 10» y, al tocarla, sus 10 objetivos.
// Rendimiento: solo la lámina desplegada lleva el lienzo animado; las demás van en fotograma fijo y chicas.
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CardFaceData } from '../../domain/cardModels';
import { formatLocal } from '../../domain/dateTime';
import type { Legend } from '../../domain/legendModels';
import { LEGEND_LOOK, legendProgress } from '../../domain/legendModels';
import { colors, font } from '../theme';
import { LegendShowcase } from './LegendShowcase';

type Props = { legend: Legend; face: CardFaceData; open: boolean; onToggle: () => void };

export function LegendRow({ legend, face, open, onToggle }: Props) {
  const look = LEGEND_LOOK[legend.code];
  const { done, total } = legendProgress(legend);
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`Ver objetivos de ${look.title}`}
        accessibilityState={{ expanded: open }}
        style={styles.head}
      >
        <LegendShowcase code={legend.code} face={face} width={open ? 200 : 110} still={!open} />
        <View style={styles.info}>
          <Text style={styles.title}>{look.title}</Text>
          <Text style={styles.count}>{`${done} de ${total}`}</Text>
          {legend.earned_at ? <Text style={styles.won}>{`Ganada el ${formatLocal(legend.earned_at)}`}</Text> : null}
          {!legend.eligible ? <Text style={styles.note}>Solo para arqueros y defensas</Text> : null}
        </View>
      </Pressable>
      {open
        ? legend.goals.map((g) => (
            <View key={g.title} style={styles.goal}>
              <Text style={[styles.goalText, g.done ? styles.goalDone : null]}>
                {g.done ? '✓ ' : ''}
                {g.title}
              </Text>
              {g.live ? <Text style={styles.live}>en vivo</Text> : null}
              <Text style={styles.goalCount}>{`${g.current}/${g.target}`}</Text>
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 6 },
  head: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  info: { flex: 1, gap: 2 },
  title: { color: '#EAF5EE', fontSize: font.heading, fontWeight: '700' },
  count: { color: '#EAF5EE', fontSize: font.body },
  won: { color: colors.mint, fontSize: font.small },
  note: { color: '#9DB8A8', fontSize: font.small },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 4 },
  goalText: { flex: 1, color: '#EAF5EE', fontSize: font.small },
  goalDone: { color: colors.mint },
  live: { color: '#FFC21A', fontSize: 11, fontWeight: '700' },
  goalCount: { color: '#9DB8A8', fontSize: font.small },
});
