// Carta del DT, familia «Pizarra» (Sprint 34): pizarrón con su formación en tiza y una jugada,
// marco de metal (niveles básicos) o de madera (hazañas). 210 × 305, como en el lienzo.

import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

import { formationDots as dots } from '../../domain/coachModels';
import type { EmblemKey } from '../../domain/featLooks';
import { COACH_SHADERS } from '../coach/coachShaders';
import { TierCanvas } from '../tier/TierCanvas';
import { FeatEmblem } from './FeatEmblem';

export const PIZARRA_W = 210;
export const PIZARRA_H = 305;
const SHAPE = '29.4,2 180.6,2 208,24.4 208,268.4 105,303 2,268.4 2,24.4';
const TAB = '5,262 205,262 205,268 105,300 5,268';
const PLAY = 'M120 120 C135 100 165 110 172 78 l-6 2 m6 -2 l2 6';
const CHALK = '#F3F4F1';

export type PizarraFrame = { kind: 'metal'; hi: string; lo: string } | { kind: 'wood' };

interface Props {
  id: string; // único en la pantalla, para los degradados
  media: number;
  formation: string | null;
  name: string;
  stats: { value: string; label: string }[];
  frame: PizarraFrame;
  accent: string; // color de tiza de la jugada, la formación escrita y el emblema
  emblem?: EmblemKey;
  tab: { text: string; bg: string; ink: string };
  look?: string; // nivel o hazaña del DT: su fondo animado en la GPU, si tiene
  gpu?: 'live' | 'still' | 'svg'; // quieto salvo la carta grande; `svg`: el pizarrón SVG
}

export function PizarraFace(props: Props) {
  const { id, media, formation, name, stats, frame, accent, emblem, tab, look, gpu = 'still' } = props;
  const shader = gpu === 'svg' || !look ? undefined : COACH_SHADERS[look];
  const rim = frame.kind === 'metal' ? `url(#rim-${id})` : '#7A5232';
  return (
    <View style={styles.card} accessible accessibilityLabel={`${tab.text}: ${name}, media ${media}`}>
      {shader ? <TierCanvas shader={shader} still={gpu === 'still'} /> : null}
      <Svg width={PIZARRA_W} height={PIZARRA_H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`board-${id}`} x1="0" y1="0" x2="0.3" y2="1">
            <Stop offset={0} stopColor="#2E3D36" />
            <Stop offset={1} stopColor="#18221E" />
          </LinearGradient>
          {frame.kind === 'metal' ? (
            <LinearGradient id={`rim-${id}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset={0} stopColor={frame.hi} />
              <Stop offset={0.5} stopColor={frame.lo} />
              <Stop offset={1} stopColor={frame.hi} />
            </LinearGradient>
          ) : null}
        </Defs>
        {shader ? null : (
          <Polygon
            points={SHAPE}
            fill={`url(#board-${id})`}
            stroke={rim}
            strokeWidth={frame.kind === 'metal' ? 5 : 7}
          />
        )}
        <Rect
          x={104}
          y={34}
          width={88}
          height={112}
          rx={6}
          fill="none"
          stroke={CHALK}
          strokeOpacity={0.35}
          strokeDasharray="4 4"
        />
        {dots(formation).map((d) => (
          <Circle key={d.key} cx={d.x} cy={d.y} r={5.5} fill="none" stroke={CHALK} strokeWidth={2.2} />
        ))}
        <Path d={PLAY} fill="none" stroke={accent} strokeWidth={2.2} strokeLinecap="round" />
        <Polygon points={TAB} fill={tab.bg} />
      </Svg>
      <View style={styles.left}>
        <Text style={styles.media}>{media}</Text>
        <Text style={styles.pos}>DT</Text>
        <Text style={[styles.formation, { color: accent }]}>{formation ?? '—'}</Text>
        {emblem ? <FeatEmblem kind={emblem} color={accent} size={36} /> : null}
      </View>
      <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
        {name}
      </Text>
      <View style={styles.rule} />
      <View style={styles.stats}>
        {stats.map((s) => (
          <Text key={s.label} style={styles.stat}>
            <Text style={styles.statValue}>{s.value}</Text> {s.label}
          </Text>
        ))}
      </View>
      <Text style={[styles.tab, { color: tab.ink }]} numberOfLines={1}>
        {tab.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: PIZARRA_W, height: PIZARRA_H },
  left: { position: 'absolute', left: 20, top: 24, alignItems: 'center' },
  media: { color: CHALK, fontSize: 46, fontWeight: '900', lineHeight: 48 },
  pos: { color: CHALK, fontSize: 18, fontWeight: '800' },
  formation: { marginTop: 4, fontSize: 18, fontWeight: '700', fontStyle: 'italic' },
  name: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 156,
    textAlign: 'center',
    color: CHALK,
    fontSize: 24,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  rule: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: 192,
    height: 1,
    backgroundColor: CHALK,
    opacity: 0.5,
  },
  stats: { position: 'absolute', left: 24, right: 24, top: 198, flexDirection: 'row', flexWrap: 'wrap' },
  stat: { width: '50%', textAlign: 'center', color: CHALK, fontSize: 10, fontWeight: '700', lineHeight: 21 },
  statValue: { fontSize: 17, fontWeight: '900' },
  tab: {
    position: 'absolute',
    left: 30,
    right: 30,
    top: 270,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 1,
  },
});
