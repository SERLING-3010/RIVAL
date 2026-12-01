// Prototipo (spike) de la familia «Prodigios»: los seis poderes, cada uno en Héroe y Villano, para
// juzgar el efecto en un iPhone real con Expo Go. Datos fijos; nada se guarda ni se pide al backend.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { MIN_TOUCH } from '../theme';
import type { Karma } from '../prodigy/palette';
import { POWER_ORDER, POWERS } from '../prodigy/powers';
import type { PowerKey } from '../prodigy/powers';
import { RevealStage } from '../prodigy/RevealStage';
import { useReveal } from '../prodigy/useReveal';

const CARD_WIDTH = 300;

type Chip<T extends string> = { value: T; label: string; color: string };

type ChipsProps<T extends string> = {
  label: string;
  chips: readonly Chip<T>[];
  selected: T;
  onSelect: (value: T) => void;
};

// Fila de fichas de selección única (radio).
function Chips<T extends string>({ label, chips, selected, onSelect }: ChipsProps<T>) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {chips.map((chip) => {
        const on = chip.value === selected;
        return (
          <Pressable
            key={chip.value}
            onPress={() => onSelect(chip.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={chip.label}
            style={[styles.chip, on ? { borderColor: chip.color } : null]}
          >
            <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>
              {on ? `✓ ${chip.label}` : chip.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProdigyDemoScreen({ onBack }: { onBack: () => void }) {
  const [powerKey, setPowerKey] = useState<PowerKey>('voltaje');
  const [karma, setKarma] = useState<Karma>('hero');
  const reveal = useReveal(useReducedMotion());
  const power = POWERS[powerKey];
  const look = power.looks[karma];
  const powerChips = POWER_ORDER.map((key) => ({
    value: key,
    label: POWERS[key].name,
    color: POWERS[key].looks[karma].colors[1],
  }));
  const karmaChips: Chip<Karma>[] = [
    { value: 'hero', label: 'Héroe', color: power.looks.hero.colors[1] },
    { value: 'villain', label: 'Villano', color: power.looks.villain.colors[1] },
  ];
  return (
    <Screen title="Prueba: Prodigios" tone="dark" onBack={onBack}>
      <Chips label="Poder" chips={powerChips} selected={powerKey} onSelect={setPowerKey} />
      <Chips label="Karma" chips={karmaChips} selected={karma} onSelect={setKarma} />
      <RevealStage cardWidth={CARD_WIDTH} power={power} look={look} reveal={reveal} />
      <PrimaryButton label="Ver revelación" onPress={reveal.play} />
      <Text style={styles.note}>Inclina el teléfono: la luz y las capas se mueven</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: {
    minHeight: MIN_TOUCH,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#2A3A33',
    backgroundColor: '#0C1A14',
  },
  chipText: { color: '#B9CCC1', fontSize: 15 },
  chipTextOn: { color: '#FFFFFF', fontWeight: '700' },
  note: { color: '#B9CCC1', fontSize: 14, textAlign: 'center' },
});
