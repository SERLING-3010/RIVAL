// Detalles propios de cada carta de evento (Sprint 36), como en el lienzo: reflectores, mes grabado, laurel,
// partida en diagonal, cuadro de copa, REC, vidrio roto, flecha que sube, muesca y grano. Caja de 240 × 340.

import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';

import type { EventFx } from '../../domain/eventModels';
import { EventMoving } from './EventMoving';
import { useSvgId } from './ShapeFx';

export const EVENT_W = 240;
export const EVENT_H = 340;
export const EVENT_SHAPE = '33.6,0 206.4,0 240,27.2 240,299.2 120,340 0,299.2 0,27.2';
const FILL = StyleSheet.absoluteFill;
const LAUREL = 'M60 86 C30 80 14 58 16 26 M60 86 C90 80 106 58 104 26';
const LEAVES = 'M22 40 l-10 -4 M20 54 l-11 0 M26 67 l-10 5 M98 40 l10 -4 M100 54 l11 0 M94 67 l10 5';
const CRACKS = 'M160 52 L128 94 L173 117 L139 170 M128 94 L80 83 L53 130 M173 117 L224 109 M139 170 L107 196';

function Static({ fx, accent }: { fx: EventFx[]; accent: string }) {
  const clip = useSvgId('evc');
  const glow = useSvgId('evg');
  const parts: ReactElement[] = [];
  if (fx.includes('split'))
    parts.push(<Rect key="shade" x={0} y={150} width={240} height={190} fill={`url(#${glow})`} />);
  if (fx.includes('laurel'))
    parts.push(
      <G key="laurel" transform="translate(110 34) scale(1.15)" opacity={0.55}>
        <Path d={LAUREL} fill="none" stroke={accent} strokeWidth={3} />
        <Path d={LEAVES} stroke={accent} strokeWidth={5} strokeLinecap="round" />
      </G>,
    );
  if (fx.includes('bracket')) {
    parts.push(<Line key="b1" x1={24} y1={155} x2={216} y2={155} stroke="#3A3A3A" strokeWidth={2} />);
    parts.push(<Line key="b2" x1={24} y1={155} x2={88} y2={155} stroke="#F6DE92" strokeWidth={2} />);
    [18, 78, 140, 202].forEach((x, i) =>
      parts.push(
        <Circle
          key={`n${x}`}
          cx={x + 7}
          cy={156}
          r={6}
          fill={i < 2 ? '#F6DE92' : '#2A2A2A'}
          stroke={i < 2 ? 'none' : '#4A4A4A'}
          strokeWidth={2}
        />,
      ),
    );
  }
  if (fx.includes('cracks'))
    parts.push(<Path key="cr" d={CRACKS} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={1.6} />);
  if (fx.includes('rec'))
    Array.from({ length: 85 }, (_, i) => i * 4).forEach((y) =>
      parts.push(
        <Line key={`s${y}`} x1={0} y1={y} x2={240} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth={1} />,
      ),
    );
  if (fx.includes('grain'))
    Array.from({ length: 60 }, (_, i) => i).forEach((i) =>
      parts.push(
        <Circle key={`g${i}`} cx={(i * 53) % 240} cy={(i * 97) % 340} r={0.9} fill="rgba(0,0,0,0.18)" />,
      ),
    );
  if (fx.includes('notch')) parts.push(<Circle key="notch" cx={240} cy={144} r={16} fill="#06120C" />);
  return (
    <Svg width={EVENT_W} height={EVENT_H} style={FILL}>
      <Defs>
        <ClipPath id={clip}>
          <Polygon points={EVENT_SHAPE} />
        </ClipPath>
        <LinearGradient id={glow} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor="#000000" stopOpacity={0} />
          <Stop offset={0.35} stopColor="#000000" stopOpacity={0.55} />
          <Stop offset={1} stopColor="#000000" stopOpacity={0.7} />
        </LinearGradient>
      </Defs>
      <G clipPath={`url(#${clip})`}>{parts}</G>
    </Svg>
  );
}

interface DetailsProps {
  fx: EventFx[];
  accent: string;
  mark: string | null;
  textOnly?: boolean; // con fondo en la GPU: solo el mes, el VS y el REC (el resto lo dibuja el sombreador)
}

export function EventDetails({ fx, accent, mark, textOnly = false }: DetailsProps) {
  return (
    <View style={FILL} pointerEvents="none">
      {mark ? <Text style={styles.mark}>{mark}</Text> : null}
      {textOnly ? null : <Static fx={fx} accent={accent} />}
      <EventMoving fx={textOnly ? fx.filter((f) => f === 'rec') : fx} />
      {fx.includes('split') ? <Text style={styles.vs}>VS</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 52,
    textAlign: 'center',
    fontSize: 96,
    fontWeight: '900',
    letterSpacing: 4,
    color: 'rgba(255,255,255,0.1)',
  },
  vs: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 86,
    textAlign: 'center',
    fontSize: 34,
    fontWeight: '900',
    fontStyle: 'italic',
    color: '#FFFFFF',
  },
});
