// Una carta Prodigio en la lista: su carta, «n de 15», la media pedida y, al tocarla, sus 15 desafíos.
// Rendimiento: solo la carta abierta se anima (`animated`); las demás van en fotograma fijo y chicas.
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CardFaceData } from '../../domain/cardModels';
import { formatLocal } from '../../domain/dateTime';
import type { KarmaSide, Prodigy } from '../../domain/prodigyModels';
import { PRODIGY_POWER, prodigyProgress } from '../../domain/prodigyModels';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, font } from '../theme';
import { faceProps } from './cardData';
import { ProdigyCard } from './ProdigyCard';

type Props = {
  prodigy: Prodigy;
  face: CardFaceData;
  karma: KarmaSide;
  open: boolean;
  animated: boolean; // la abierta, salvo que haya una revelación en curso
  onToggle: () => void;
  onReveal: () => void;
};

export function ProdigyRow({ prodigy, face, karma, open, animated, onToggle, onReveal }: Props) {
  const { done, total } = prodigyProgress(prodigy);
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`Ver desafíos de ${prodigy.title}`}
        accessibilityState={{ expanded: open }}
        style={styles.head}
      >
        <ProdigyCard
          power={PRODIGY_POWER[prodigy.code]}
          karma={karma}
          {...faceProps(face)}
          width={open ? 200 : 110}
          still={!animated}
        />
        <View style={styles.info}>
          <Text style={styles.title}>{prodigy.title}</Text>
          <Text style={styles.count}>{`${done} de ${total}`}</Text>
          <Text style={styles.note}>{`Media pedida: ${prodigy.min_media}`}</Text>
          {prodigy.earned_at ? <Text style={styles.won}>{`Ganada el ${formatLocal(prodigy.earned_at)}`}</Text> : null}
        </View>
      </Pressable>
      {prodigy.earned_at ? <PrimaryButton label="Ver revelación" variant="secondary" onPress={onReveal} /> : null}
      {open
        ? prodigy.goals.map((g) => (
            <View key={g.title} style={styles.goal}>
              <Text style={[styles.goalText, g.done ? styles.goalDone : null]}>
                {g.done ? '✓ ' : ''}
                {g.title}
              </Text>
              {g.live ? <Text style={styles.live}>en vivo</Text> : null}
              <Text style={styles.goalCount}>{`${g.current}/${g.target}`}</Text>
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 6 },
  head: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  info: { flex: 1, gap: 2 },
  title: { color: '#EAF5EE', fontSize: font.heading, fontWeight: '700' },
  count: { color: '#EAF5EE', fontSize: font.body },
  won: { color: colors.mint, fontSize: font.small },
  note: { color: '#9DB8A8', fontSize: font.small },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 4 },
  goalText: { flex: 1, color: '#EAF5EE', fontSize: font.small },
  goalDone: { color: colors.mint },
  live: { color: '#FFC21A', fontSize: 11, fontWeight: '700' },
  goalCount: { color: '#9DB8A8', fontSize: font.small },
});
