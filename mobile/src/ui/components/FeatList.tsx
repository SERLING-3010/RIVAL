// Cartas de hazaña del jugador (Sprint 31): las ganadas y el avance de las demás. Diseño provisional:
// el dueño enviará los diseños definitivos de cada carta.

import { StyleSheet, Text, View } from 'react-native';

import type { FeatCard } from '../../domain/featModels';
import { bonusText, featName, featStatus, sortFeats } from '../../domain/featModels';
import { font } from '../theme';

interface Props {
  feats: FeatCard[];
  bonus: number;
  nameOf?: (code: string) => string; // Sprint 34: las hazañas del DT tienen sus propios nombres
}

export function FeatList({ feats, bonus, nameOf = featName }: Props) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Cartas de hazaña · {bonusText(bonus)}</Text>
      <Text style={styles.note}>
        Se ganan una vez y suben todos tus atributos. Las rachas cuentan partidos seguidos contra al menos 3
        rivales distintos.
      </Text>
      {sortFeats(feats).map((f) => (
        <View
          key={f.code}
          style={[styles.row, f.earned_at ? styles.earned : null]}
          accessible
          accessibilityLabel={`${nameOf(f.code)}, +${f.bonus}. ${f.goal}. ${featStatus(f)}`}
        >
          <View style={styles.middle}>
            <Text style={styles.name}>
              {nameOf(f.code)} <Text style={styles.bonus}>+{f.bonus}</Text>
            </Text>
            <Text style={styles.goal}>{f.goal}</Text>
            {f.earned_at ? null : (
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${Math.round((f.current / Math.max(f.target, 1)) * 100)}%` },
                  ]}
                />
              </View>
            )}
          </View>
          <Text style={[styles.status, f.earned_at ? styles.done : null]}>{featStatus(f)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 12, gap: 8 },
  title: { color: '#EAF5EE', fontSize: font.body, fontWeight: '800' },
  note: { color: '#9DB8A8', fontSize: font.small, lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 10 },
  earned: { backgroundColor: 'rgba(246,222,146,0.12)', borderWidth: 1, borderColor: '#C99A35' },
  middle: { flex: 1, gap: 3 },
  name: { color: '#EAF5EE', fontSize: font.small, fontWeight: '800' },
  bonus: { color: '#F6DE92' },
  goal: { color: '#9DB8A8', fontSize: font.small },
  track: { height: 6, borderRadius: 3, backgroundColor: '#1D3A29', overflow: 'hidden' },
  fill: { height: 6, backgroundColor: '#2BD46B' },
  status: { color: '#9DB8A8', fontSize: font.small, minWidth: 56, textAlign: 'right' },
  done: { color: '#F6DE92', fontWeight: '800' },
});
