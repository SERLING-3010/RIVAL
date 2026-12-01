// Prototipo (spike) de la carta «Voltaje» de la familia «Prodigios»: sirve para juzgar el efecto
// en un iPhone real con Expo Go. Datos fijos; nada se guarda ni se pide al backend.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { MIN_TOUCH } from '../theme';
import { KARMA_LOOK } from '../prodigy/palette';
import type { Karma } from '../prodigy/palette';
import { RevealStage } from '../prodigy/RevealStage';
import { useReveal } from '../prodigy/useReveal';

const CARD_WIDTH = 300;
const CHIPS: { value: Karma; label: string }[] = [
  { value: 'hero', label: 'Héroe' },
  { value: 'villain', label: 'Villano' },
];

export function ProdigyDemoScreen({ onBack }: { onBack: () => void }) {
  const [karma, setKarma] = useState<Karma>('hero');
  const reveal = useReveal(useReducedMotion());
  const look = KARMA_LOOK[karma];
  return (
    <Screen title="Prueba: Prodigio Voltaje" tone="dark" onBack={onBack}>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Karma">
        {CHIPS.map((chip) => {
          const on = chip.value === karma;
          return (
            <Pressable
              key={chip.value}
              onPress={() => setKarma(chip.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={chip.label}
              style={[styles.chip, on ? { borderColor: KARMA_LOOK[chip.value].colors[1] } : null]}
            >
              <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>
                {on ? `✓ ${chip.label}` : chip.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <RevealStage cardWidth={CARD_WIDTH} look={look} reveal={reveal} />
      <PrimaryButton label="Ver revelación" onPress={reveal.play} />
      <Text style={styles.note}>Inclina el teléfono: la luz y las capas se mueven</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  chip: {
    minHeight: MIN_TOUCH,
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#2A3A33',
    backgroundColor: '#0C1A14',
  },
  chipText: { color: '#B9CCC1', fontSize: 15 },
  chipTextOn: { color: '#FFFFFF', fontWeight: '700' },
  note: { color: '#B9CCC1', fontSize: 14, textAlign: 'center' },
});
