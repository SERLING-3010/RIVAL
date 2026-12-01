// Marcador del partido en vivo: periodo, modo, cronómetro (se redibuja cada segundo) y goles de cada equipo.

import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { LiveMatch } from '../../domain/liveModels';
import { clockAt, durationLabel, LIVE_MODE_LABEL } from '../../domain/liveModels';
import { colors, font, radius, space } from '../theme';

interface Props {
  live: LiveMatch;
  receivedAt: number;
  hostName: string;
  guestName: string;
}

export function LiveScoreboard({ live, receivedAt, hostName, guestName }: Props) {
  const [now, setNow] = useState(Date.now());
  const running = live.phase !== 'ENDED';
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  const clock = clockAt(live, now, receivedAt);
  const [main, extra] = clock.label.split(' ');
  return (
    <View style={styles.card} accessibilityLabel={`${clock.period}, ${clock.label}`}>
      <View style={styles.row}>
        <Text style={styles.period}>{clock.period}</Text>
        <Text style={styles.mode}>{LIVE_MODE_LABEL[live.mode]}</Text>
      </View>
      <View style={styles.clockRow}>
        <Text style={styles.clock}>{main}</Text>
        {extra ? <Text style={styles.extra}>{extra}</Text> : null}
      </View>
      <View style={styles.row}>
        <Text style={styles.team} numberOfLines={2}>{hostName}</Text>
        <Text style={styles.score} accessibilityRole="header">
          {live.host_score} – {live.guest_score}
        </Text>
        <Text style={[styles.team, styles.right]} numberOfLines={2}>{guestName}</Text>
      </View>
      {live.phase === 'ENDED' ? (
        <Text style={styles.note}>
          1.er tiempo {durationLabel(live.first_seconds)} · 2.º tiempo {durationLabel(live.second_seconds)} · total{' '}
          {durationLabel(live.total_seconds)}
          {live.auto_ended ? ' · cerrado automáticamente a las 4 h' : ''}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.night, borderRadius: radius.md, padding: space.md, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  period: { color: colors.mint, fontSize: font.small, fontWeight: '700', textTransform: 'uppercase' },
  mode: { color: '#FFFFFF', fontSize: font.small, fontWeight: '600' },
  clockRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: space.sm },
  clock: { color: colors.accent, fontSize: 56, fontWeight: '900', fontVariant: ['tabular-nums'] },
  extra: { color: colors.mint, fontSize: 24, fontWeight: '800' },
  team: { flex: 1, color: '#FFFFFF', fontSize: font.small, fontWeight: '600' },
  right: { textAlign: 'right' },
  score: { color: '#FFFFFF', fontSize: 40, fontWeight: '900' },
  note: { color: '#C9DED1', fontSize: font.small },
});
