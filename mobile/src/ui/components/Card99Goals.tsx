// Los objetivos de una carta 99: «actual/meta» y una marca si ya están hechos.
import { StyleSheet, Text, View } from 'react-native';

import type { Goal99 } from '../../domain/cards99Models';
import { font } from '../theme';

export function Card99Goals({ goals }: { goals: Goal99[] }) {
  return (
    <View style={styles.list}>
      {goals.map((g, i) => (
        <View key={`${i}|${g.title}`} style={styles.row}>
          <Text style={[styles.title, g.done && styles.done]}>{`${g.done ? '✓ ' : ''}${g.title}`}</Text>
          <Text style={styles.count}>{`${g.current}/${g.target}`}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6, paddingTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  title: { color: '#EAF5EE', fontSize: font.small, flex: 1 },
  done: { color: '#7DDC9A', fontWeight: '700' },
  count: { color: '#9DB8A8', fontSize: font.small },
});
