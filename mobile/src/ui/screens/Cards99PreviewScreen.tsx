// Pantalla temporal de prueba: la carta elegida en vivo y las 20 quietas debajo.
// No pide nada al backend. Se quita en la Tarea 5.

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import type { Position99 } from '../../domain/cards99Models';
import { Card99Card } from '../cards99/Card99Card';
import { CARD99_IMAGES } from '../cards99/images';
import { CARD99_LOOK } from '../cards99/look';
import { Screen } from '../components/Screen';

// Media de muestra por posición.
const SAMPLE_MEDIA: Record<Position99, number> = { GK: 90, DEF: 91, MID: 92, FWD: 93 };

// Primero las que tienen ilustración; dentro de cada grupo, el orden de CARD99_LOOK.
const ENTRIES = Object.entries(CARD99_LOOK);
const ORDERED = [
  ...ENTRIES.filter(([c]) => CARD99_IMAGES[c] !== undefined),
  ...ENTRIES.filter(([c]) => CARD99_IMAGES[c] === undefined),
];

export function Cards99PreviewScreen({ onBack }: { onBack: () => void }) {
  const [chosen, setChosen] = useState(0);
  const entry = ORDERED[chosen];
  return (
    <Screen title="Las 20 (prueba)" tone="dark" onBack={onBack}>
      <ScrollView contentContainerStyle={styles.list}>
        {/* La grande se oculta al lector: su gemela quieta de la cuadrícula ya la nombra. */}
        <View
          testID="cards99-big"
          accessibilityHint={entry?.[1].title}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={styles.big}
        >
          {entry && (
            <Card99Card
              code={entry[0]}
              title={entry[1].title}
              position={entry[1].position}
              media={SAMPLE_MEDIA[entry[1].position]}
              width={300}
            />
          )}
        </View>
        <View style={styles.grid}>
          {ORDERED.map(([code, look], i) => (
            <Pressable key={code} accessibilityRole="button" onPress={() => setChosen(i)}>
              <Card99Card
                code={code}
                title={look.title}
                position={look.position}
                media={SAMPLE_MEDIA[look.position]}
                width={100}
                still
              />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16, paddingBottom: 24 },
  big: { alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
});
