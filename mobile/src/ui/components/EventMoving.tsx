// Lo que se mueve en las cartas de evento (Sprint 36): reflectores que barren, REC que parpadea, la flecha
// de la Revelación y los destellos del Once del Año. Caja de 240 × 340, como en el lienzo.

import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polygon } from 'react-native-svg';

import type { EventFx } from '../../domain/eventModels';
import { Pulse } from './CardLoops';

const FILL = StyleSheet.absoluteFill;
const W = 240;
const H = 340;
const STARS: [number, number, number][] = [
  [22, 30, 2],
  [74, 20, 1.6],
  [84, 50, 2.2],
  [30, 54, 1.6],
  [58, 40, 1.8],
];

/** Lo que se mueve: reflectores que barren, REC que parpadea y la flecha de la Revelación. */
export function EventMoving({ fx }: { fx: EventFx[] }) {
  return (
    <>
      {fx.includes('beams') ? (
        <Pulse duration={1500} from={0.25} to={0.6} style={FILL}>
          <Svg width={W} height={H} style={FILL}>
            <Polygon points="-26,-40 54,-40 120,300 70,300" fill="rgba(255,255,255,0.35)" />
            <Polygon points="186,-40 266,-40 170,300 120,300" fill="rgba(122,224,255,0.35)" />
          </Svg>
        </Pulse>
      ) : null}
      {fx.includes('rec') ? (
        <Pulse duration={600} from={0.2} to={1} style={styles.rec}>
          <Text style={styles.recText}>● REC</Text>
        </Pulse>
      ) : null}
      {fx.includes('arrow') ? (
        <Pulse duration={1000} from={0.4} to={1} style={styles.arrow}>
          <Svg width={80} height={96} viewBox="0 0 70 80">
            <Path
              d="M35 78 V12 M12 34 L35 10 L58 34"
              fill="none"
              stroke="#FFF3C4"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pulse>
      ) : null}
    </>
  );
}

export function EventStars({ color }: { color: string }) {
  return (
    <Pulse duration={1100} from={0.15} to={1} style={FILL}>
      {STARS.map(([x, y, r]) => (
        <View
          key={`${x}-${y}`}
          style={[
            styles.star,
            {
              left: `${x}%`,
              top: `${y}%`,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </Pulse>
  );
}

const styles = StyleSheet.create({
  rec: { position: 'absolute', right: 20, top: 30 },
  recText: { fontSize: 10, fontWeight: '900', color: '#FF4D4D' },
  arrow: { position: 'absolute', right: 34, top: 46 },
  star: { position: 'absolute' },
});
