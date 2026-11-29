// Capas propias de cada nivel (Sprint 23): segunda lámina, tornasol, aurora, brillo, destellos y borde que late.
// Sprint 35: todas se dibujan dentro de la silueta de la carta, como en el lienzo.

import { StyleSheet, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import type { TierLook } from '../../domain/cardTiers';
import { Pulse } from './CardLoops';
import { ShapeBand, ShapeGradient } from './ShapeFx';

const FILL = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
const STARS: [string, string, number][] = [
  ['20%', '18%', 4],
  ['72%', '12%', 3],
  ['84%', '46%', 5],
  ['30%', '52%', 3],
  ['58%', '34%', 4],
  ['12%', '40%', 3],
  ['66%', '62%', 3],
];
const HOLO = [
  'rgba(255,122,217,0)',
  'rgba(255,122,217,0.5)',
  'rgba(122,224,255,0.5)',
  'rgba(182,255,122,0.5)',
  'rgba(255,226,122,0)',
] as const;
const AURORA = [
  'rgba(43,212,107,0)',
  'rgba(43,212,107,0.75)',
  'rgba(122,224,255,0.55)',
  'rgba(199,125,255,0.45)',
  'rgba(199,125,255,0)',
] as const;
const SHEEN = ['rgba(255,255,255,0)', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)'] as const;
const LOCATIONS = [0, 0.28, 0.48, 0.72, 1];

/** Lo que va debajo del texto de la carta, en el orden en que se apila. `shape`: la silueta en porcentajes. */
export function TierEffects({ look, shape }: { look: TierLook; shape: string }) {
  return (
    <>
      {look.shift ? (
        <Pulse duration={2600} from={0} to={1} style={FILL}>
          <ShapeGradient shape={shape} colors={look.shift} locations={LOCATIONS} />
        </Pulse>
      ) : null}
      {look.aurora ? (
        <ShapeBand shape={shape} stops={AURORA} width={70} duration={3600} bounce opacity={0.8} />
      ) : null}
      {look.holo ? (
        <ShapeBand shape={shape} stops={HOLO} width={80} duration={1800} bounce opacity={0.45} />
      ) : null}
      {look.sheen ? <ShapeBand shape={shape} stops={SHEEN} width={34} duration={2000} pause={1600} /> : null}
      {look.stars ? (
        <Pulse duration={1100} from={0.15} to={1} style={FILL}>
          {STARS.map(([left, top, size]) => (
            <View
              key={`${left}-${top}`}
              style={[
                styles.star,
                {
                  left,
                  top,
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: look.stars ?? '#FFFFFF',
                },
              ]}
            />
          ))}
        </Pulse>
      ) : null}
      {look.glow ? (
        <Pulse duration={1300} from={0.25} to={0.85} style={FILL}>
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={StyleSheet.absoluteFill}
          >
            <Polygon
              points={shape}
              fill="none"
              stroke={look.glow}
              strokeWidth={6}
              vectorEffect="non-scaling-stroke"
            />
          </Svg>
        </Pulse>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  star: { position: 'absolute' },
});
