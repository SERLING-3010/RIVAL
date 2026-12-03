// Frente de una carta de hazaña (Sprint 31), 200 × 290, con el diseño de su familia (Luz, Metal o Lámina).

import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Polygon, Stop } from 'react-native-svg';

import { featLook } from '../../domain/featLooks';
import { featName } from '../../domain/featModels';
import { FEAT_SHADERS } from '../feat/featShaders';
import { TierCanvas } from '../tier/TierCanvas';
import { Pulse } from './CardLoops';
import { FeatEmblem } from './FeatEmblem';
import { stopPaint } from './svgStop';

export const FEAT_W = 200;
export const FEAT_H = 290;
const SHAPE = '28,1.5 172,1.5 198.5,23 198.5,255 100,288.5 1.5,255 1.5,23';
const TAB = '3,250 197,250 197,254 100,287 3,254';
const CONTOUR =
  'M0 40 C30 30 40 8 70 0 M0 58 C38 46 50 18 92 0 M200 214 C170 226 160 262 128 290 M200 196 C160 212 146 250 104 290';

interface Props {
  code: string;
  player: string;
  media: number;
  position: string;
  stats: { value: string; label: string }[]; // seis, en el orden de la carta
  gpu?: 'live' | 'still' | 'svg'; // fondo en la GPU (quieto salvo la carta grande); `svg`: la lámina SVG
}

export function FeatCardFace({ code, player, media, position, stats, gpu = 'still' }: Props) {
  const look = featLook(code);
  const shader = gpu === 'svg' ? undefined : FEAT_SHADERS[code];
  const neon = look.family === 'LUZ' ? look.colors[0] : null;
  const ink = { color: look.ink };
  const glow = neon
    ? { textShadowColor: neon, textShadowRadius: 8, textShadowOffset: { width: 0, height: 0 } }
    : null;
  const stops = neon ? ['#10151C', '#030406'] : look.colors;
  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`Carta de hazaña ${featName(code)} de ${player}, media ${media}`}
    >
      {shader ? <TierCanvas shader={shader} still={gpu === 'still'} /> : null}
      {shader ? null : (
        <Svg width={FEAT_W} height={FEAT_H} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id={`feat-${code}`} x1="0" y1="0" x2="1" y2="1">
              {stops.map((c, i) => (
                <Stop
                  key={`${c}-${i}`}
                  offset={stops.length > 1 ? i / (stops.length - 1) : 0}
                  {...stopPaint(c)}
                />
              ))}
            </LinearGradient>
          </Defs>
          <Polygon points={SHAPE} fill={`url(#feat-${code})`} stroke={neon ?? look.tab} strokeWidth={3} />
          {look.family === 'METAL' ? (
            <Path d={CONTOUR} fill="none" stroke={look.ink} strokeOpacity={0.45} strokeWidth={1.2} />
          ) : null}
          {look.family === 'LAMINA' ? (
            <>
              <Polygon points="28,1.5 70,1.5 1.5,60 1.5,23" fill={look.tab} fillOpacity={0.85} />
              <Polygon points="90,1.5 172,1.5 198.5,23 198.5,110" fill={look.band} fillOpacity={0.6} />
            </>
          ) : null}
          <Polygon points={TAB} fill={look.tab} />
        </Svg>
      )}
      {neon && !shader ? (
        <Pulse duration={1400} from={0.35} to={0.9} style={StyleSheet.absoluteFill}>
          <Svg width={FEAT_W} height={FEAT_H} style={StyleSheet.absoluteFill}>
            <Polygon points={SHAPE} fill="none" stroke={neon} strokeOpacity={0.5} strokeWidth={9} />
          </Svg>
        </Pulse>
      ) : null}
      <View style={styles.left}>
        <Text style={[styles.media, ink, glow]}>{media}</Text>
        <Text style={[styles.pos, ink, glow]}>{position}</Text>
      </View>
      <View style={styles.emblem}>
        {look.text ? (
          <Text style={[styles.emblemText, ink, glow]}>{look.text}</Text>
        ) : look.emblem ? (
          <FeatEmblem kind={look.emblem} color={look.ink} />
        ) : null}
      </View>
      <Text style={[styles.player, ink, glow]} numberOfLines={1} adjustsFontSizeToFit>
        {player.toUpperCase()}
      </Text>
      <View style={[styles.rule, { backgroundColor: look.ink }]} />
      <View style={styles.stats}>
        {stats.map((s) => (
          <Text key={s.label} style={[styles.stat, ink, glow]}>
            <Text style={styles.statValue}>{s.value}</Text> {s.label}
          </Text>
        ))}
      </View>
      <Text style={[styles.tab, { color: look.tabInk }]} numberOfLines={1}>
        {featName(code).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: FEAT_W, height: FEAT_H },
  left: { position: 'absolute', left: 20, top: 22, alignItems: 'center' },
  media: { fontSize: 44, fontWeight: '900', lineHeight: 46 },
  pos: { fontSize: 16, fontWeight: '800' },
  emblem: { position: 'absolute', right: 22, top: 34, width: 86, alignItems: 'center' },
  emblemText: { fontSize: 40, fontWeight: '900', fontStyle: 'italic' },
  player: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 140,
    textAlign: 'center',
    fontSize: 21,
    fontWeight: '900',
  },
  rule: { position: 'absolute', left: 22, right: 22, top: 172, height: 1, opacity: 0.6 },
  stats: { position: 'absolute', left: 24, right: 24, top: 178, flexDirection: 'row', flexWrap: 'wrap' },
  stat: { width: '50%', textAlign: 'center', fontSize: 10, fontWeight: '700', lineHeight: 22 },
  statValue: { fontSize: 17, fontWeight: '900' },
  tab: {
    position: 'absolute',
    left: 30,
    right: 30,
    top: 256,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 1,
  },
});
