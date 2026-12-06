// Pantalla temporal de prueba: lista las 20 Cartas 99 y si ya tienen ilustración.
// No pide nada al backend. Se quita en la Tarea 5.

import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CARD99_IMAGES } from '../cards99/images';
import { CARD99_LOOK } from '../cards99/look';
import { Screen } from '../components/Screen';

export function Cards99PreviewScreen({ onBack }: { onBack: () => void }) {
  return (
    <Screen title="Las 20 (prueba)" tone="dark" onBack={onBack}>
      <ScrollView contentContainerStyle={styles.list}>
        {Object.entries(CARD99_LOOK).map(([code, look]) => (
          <View key={code} style={styles.item} accessibilityLabel={`Carta 99 ${look.title}`}>
            <Text style={styles.title}>{look.title}</Text>
            <Text style={styles.info}>{CARD99_IMAGES[code] === undefined ? 'Sin imagen' : 'Con imagen'}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12, paddingBottom: 24 },
  item: { padding: 12, borderRadius: 8, backgroundColor: '#1B1B26' },
  title: { color: '#F7D774', fontSize: 16, fontWeight: '700' },
  info: { color: '#C9C9D6', fontSize: 13 },
});
