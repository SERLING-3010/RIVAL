// Anotar un gol en vivo: el planillero elige el jugador (o «Sin asignar») y, si quiere, el tipo de gol.

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GOAL_KIND_LABEL, GOAL_KINDS } from '../../domain/goalKinds';
import type { EligiblePlayer } from '../../domain/liveModels';
import { colors, font, radius, space } from '../theme';
import { ChoiceChips } from './ChoiceChips';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  teamName: string;
  players: EligiblePlayer[];
  busy: boolean;
  onConfirm: (scorerId: number | null, kind: string | null) => void;
  onCancel: () => void;
}

const NONE = 'none';

export function LiveGoalSheet({ teamName, players, busy, onConfirm, onCancel }: Props) {
  const [scorer, setScorer] = useState<string | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const choices = [
    ...players.map((p) => ({ value: String(p.user_id), label: p.display_name })),
    { value: NONE, label: 'Sin asignar' },
  ];
  return (
    <View style={styles.sheet}>
      <Text style={styles.title}>Gol de {teamName}</Text>
      <ChoiceChips
        label="¿Quién lo hizo?"
        choices={choices}
        selected={scorer ? [scorer] : []}
        onToggle={(v) => setScorer((s) => (s === v ? null : v))}
      />
      <ChoiceChips
        label="Tipo de gol (opcional)"
        choices={GOAL_KINDS.map((k) => ({ value: k, label: GOAL_KIND_LABEL[k] }))}
        selected={kind ? [kind] : []}
        onToggle={(v) => setKind((k) => (k === v ? null : v))}
      />
      <PrimaryButton
        label="Anotar gol"
        disabled={busy}
        onPress={() => onConfirm(scorer && scorer !== NONE ? Number(scorer) : null, kind)}
      />
      <PrimaryButton label="Cancelar" variant="secondary" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  title: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
});
