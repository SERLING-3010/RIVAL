// Píldora de la esquina del partido (Sprint 39): «En vivo» para iniciarlo, el minuto mientras corre y
// «Terminado» al final. Abre la pantalla del partido en vivo.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { LiveMatch } from '../../domain/liveModels';
import { livePill } from '../../domain/liveModels';
import { colors, font, MIN_TOUCH, space } from '../theme';

interface Props {
  live: LiveMatch | null;
  canStart: boolean;
  onPress: () => void;
}

export function LivePill({ live, canStart, onPress }: Props) {
  const pill = livePill(live, canStart);
  if (pill === null) return null;
  const idle = pill.tone === 'idle';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={idle ? 'Abrir el partido en vivo' : pill.text.replace('● ', '')}
      style={[styles.pill, idle ? styles.idle : styles.dark]}
    >
      {pill.tone === 'live' ? <View style={styles.dot} /> : null}
      <Text style={[styles.text, idle ? styles.idleText : null]}>{pill.text.replace('● ', '')}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    borderRadius: 999,
  },
  dark: { backgroundColor: colors.night },
  idle: { borderWidth: 1.5, borderColor: colors.link, backgroundColor: colors.background },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  text: { color: '#FFFFFF', fontSize: font.small, fontWeight: '700' },
  idleText: { color: colors.link },
});
