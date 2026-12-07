// Tarjeta «Próximo partido» de Inicio (Sprint 40), como en el lienzo: fondo de noche con borde neón,
// los dos equipos, hora y lugar, y un botón para abrir el partido. Si se está jugando, lo dice.

import { StyleSheet, Text, View } from 'react-native';

import { initials } from '../../domain/cardModels';
import { formatLocal } from '../../domain/dateTime';
import type { NextMatch } from '../../domain/nextMatchModels';
import { modalityLabel, nextMatchHeading } from '../../domain/nextMatchModels';
import { colors, font, radius, space } from '../theme';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  match: NextMatch;
  onOpen: (contractId: number) => void;
}

function Side({ name, rival }: { name: string; rival: boolean }) {
  return (
    <View style={styles.side}>
      <Text style={[styles.crest, rival ? styles.rivalCrest : null]}>{initials(name)}</Text>
      <Text style={styles.name} numberOfLines={2}>{name}</Text>
    </View>
  );
}

export function NextMatchCard({ match, onOpen }: Props) {
  const live = match.live_phase !== null;
  const rivalIsHost = match.my_team_id !== match.host.id;
  return (
    <View style={[styles.card, live ? styles.liveCard : null]}>
      <View style={styles.row}>
        <View style={styles.headingRow}>
          {live ? <View style={styles.dot} /> : null}
          <Text style={styles.heading}>{nextMatchHeading(match)}</Text>
        </View>
        <Text style={styles.chip}>{modalityLabel(match.host.modality_code)}</Text>
      </View>
      <View style={styles.row}>
        <Side name={match.host.name} rival={rivalIsHost} />
        <Text style={styles.vs}>VS</Text>
        <Side name={match.guest.name} rival={!rivalIsHost} />
      </View>
      <Text style={styles.meta}>{formatLocal(match.kickoff_at)}</Text>
      {match.place_note ? <Text style={styles.meta}>{match.place_note}</Text> : null}
      <PrimaryButton label={live ? 'Ver en vivo' : 'Ver partido'} onPress={() => onOpen(match.contract_id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.night, borderRadius: radius.md, padding: space.md, gap: space.sm,
    borderWidth: 1, borderColor: 'rgba(43,212,107,0.5)' },
  liveCard: { borderColor: colors.accent, borderWidth: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  heading: { color: colors.mint, fontSize: font.small, fontWeight: '700', textTransform: 'uppercase' },
  chip: { color: '#FFFFFF', fontSize: font.small, fontWeight: '600', backgroundColor: '#1F5A3E',
    borderRadius: 999, paddingHorizontal: space.sm, paddingVertical: 2, overflow: 'hidden' },
  side: { flex: 1, alignItems: 'center', gap: space.xs },
  crest: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surface, color: colors.link,
    fontSize: 20, fontWeight: '900', textAlign: 'center', textAlignVertical: 'center', lineHeight: 52,
    overflow: 'hidden' },
  rivalCrest: { backgroundColor: colors.night, color: colors.mint, borderWidth: 2, borderColor: colors.mint },
  name: { color: '#FFFFFF', fontSize: font.small, fontWeight: '600', textAlign: 'center' },
  vs: { color: '#FFFFFF', fontSize: 26, fontWeight: '900', fontStyle: 'italic' },
  meta: { color: '#C9DED1', fontSize: font.small },
});
