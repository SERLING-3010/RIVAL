// Pantalla temporal de prueba: las 20 Cartas 99 a 280 de ancho para revisarlas en el teléfono.
// No pide nada al backend. Se quita en la Tarea 5.

import { ScrollView, StyleSheet, View } from 'react-native';

import type { Position99 } from '../../domain/cards99Models';
import { Card99Face } from '../cards99/Card99Face';
import { CARD99_ART } from '../cards99/art';
import { Screen } from '../components/Screen';

const SAMPLE_MEDIA: Record<Position99, number> = { GK: 90, DEF: 91, MID: 92, FWD: 93 };

export function Cards99PreviewScreen({ onBack }: { onBack: () => void }) {
  return (
    <Screen title="Las 20 (prueba)" tone="dark" onBack={onBack}>
      <ScrollView contentContainerStyle={styles.list}>
        {Object.values(CARD99_ART).map((art) => (
          <View key={art.code} style={styles.item}>
            <Card99Face
              code={art.code}
              title={art.title}
              position={art.position}
              media={SAMPLE_MEDIA[art.position]}
              width={280}
            />
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 24, paddingBottom: 24, alignItems: 'center' },
  item: { width: 280 },
});
