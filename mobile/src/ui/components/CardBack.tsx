// Reverso de la carta: misma lámina que el frente, con los seis hechos (Sprint 30), últimos partidos,
// insignias y avance. Con una Carta 99 en la vitrina va más apretado (su escudo es más angosto abajo)
// y los resultados van en el negro de la silueta.

import { StyleSheet, Text, View } from 'react-native';

import type { RecentResult } from '../../domain/cardModels';
import { backFacts, nextTierText, RESULT_LABEL } from '../../domain/cardModels';
import { tierProgress } from '../../domain/cardProgress';
import type { PlayerCard } from '../../domain/managerModels';
import { isCard99, ShowcaseFoil, showcaseInk } from './ShowcaseFoil';
import { shade } from './TierFoil';

const RESULT_COLOR: Record<RecentResult, string> = { W: '#2BD46B', D: '#6B7F74', L: '#FF7A33' };
const SILHOUETTE = '#0A0703'; // el negro de la silueta de las Cartas 99

export function CardBack({ player }: { player: PlayerCard }) {
  const c = player.card;
  const ink = showcaseInk(player.showcase, c.display_tier);
  const c99 = isCard99(player.showcase);
  const t = c99 ? tight : null; // estilos encogidos de la Carta 99, encima de los normales
  const text = { color: ink };
  const soft = { color: ink, opacity: 0.75 };
  const panel = { backgroundColor: shade(ink, 0.14) };
  const done = tierProgress(c);
  const box = (value: string, label: string) => (
    <View key={label} style={[styles.box, panel, t?.box]}>
      <Text style={[styles.boxValue, text, t?.boxValue]}>{value}</Text>
      <Text style={[styles.boxLabel, soft, t?.boxLabel]}>{label}</Text>
    </View>
  );
  return (
    <ShowcaseFoil showcase={player.showcase} tier={c.display_tier} style={[styles.face, t?.face]}>
      <Text style={[styles.name, text, t?.name]} numberOfLines={1} adjustsFontSizeToFit>
        {(player.card_name ?? player.display_name).toUpperCase()}
      </Text>
      <Text style={[styles.small, soft, t?.small]}>{player.teams.map((t) => t.name).join(' · ') || 'Sin equipo'}</Text>
      <View style={[styles.facts, t?.gap]}>{backFacts(player).map((f) => box(f.value, f.label))}</View>
      <Text style={[styles.section, soft, t?.section]}>ÚLTIMOS PARTIDOS</Text>
      <View style={[styles.row, t?.gap]}>
        {c.recent.length === 0 ? (
          <Text style={[styles.small, soft, t?.small]}>Aún sin partidos confirmados.</Text>
        ) : null}
        {c.recent.map((r, i) => (
          <View key={`${r}-${i}`} style={[styles.result, t?.result, { backgroundColor: c99 ? SILHOUETTE : RESULT_COLOR[r] }]}>
            <Text style={[styles.resultText, t?.resultText, c99 ? text : null]}>{RESULT_LABEL[r]}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.section, soft, t?.section]}>INSIGNIAS</Text>
      <View style={styles.chips}>
        {c.badges.length === 0 ? <Text style={[styles.small, soft, t?.small]}>Todavía ninguna.</Text> : null}
        {c.badges.slice(0, c99 ? 3 : 4).map((b) => (
          <Text key={b} style={[styles.chip, text, t?.chip, { borderColor: shade(ink, 0.5) }]}>
            {b}
          </Text>
        ))}
      </View>
      <Text style={[styles.section, soft, t?.section]}>{nextTierText(c).toUpperCase()}</Text>
      <View style={[styles.track, { backgroundColor: shade(ink, 0.2) }]}>
        <View style={[styles.fill, { width: `${Math.round(done * 100)}%`, backgroundColor: ink }]} />
      </View>
      <Text style={[styles.foot, soft, t?.foot]}>
        Hechos de partidos confirmados. Los atributos suben con victorias y calificaciones.
      </Text>
    </ShowcaseFoil>
  );
}

const styles = StyleSheet.create({
  face: { padding: 20, paddingBottom: 56, gap: 8 }, // Sprint 35: la punta de abajo no tapa el texto
  name: { fontSize: 22, fontWeight: '900' },
  small: { fontSize: 11 },
  row: { flexDirection: 'row', gap: 6 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  box: { width: '31%', flexGrow: 1, borderRadius: 8, paddingVertical: 5, alignItems: 'center' },
  boxValue: { fontSize: 18, fontWeight: '900' },
  boxLabel: { fontSize: 9, fontWeight: '700' },
  section: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  result: { flex: 1, height: 26, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  resultText: { color: '#06120C', fontSize: 12, fontWeight: '900' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  chip: {
    fontSize: 10,
    fontWeight: '700',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8 },
  foot: { fontSize: 10 },
});

// Carta 99: el escudo tiene las esquinas de arriba cortadas, el marco más grueso y la punta abajo,
// así que la ficha va más adentro y con letra más chica para no salirse.
const tight = StyleSheet.create({
  face: { paddingHorizontal: 30, paddingTop: 30, paddingBottom: 84, gap: 5 },
  name: { fontSize: 17 },
  small: { fontSize: 9 },
  gap: { gap: 4 },
  box: { paddingVertical: 3, borderRadius: 6 },
  boxValue: { fontSize: 14 },
  boxLabel: { fontSize: 7.5 },
  section: { fontSize: 8 },
  result: { height: 20, borderRadius: 5 },
  resultText: { fontSize: 10 },
  chip: { fontSize: 8, paddingHorizontal: 6, paddingVertical: 2 },
  foot: { fontSize: 8 },
});
