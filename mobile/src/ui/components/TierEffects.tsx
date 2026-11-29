// Efectos de cada nivel (Sprint 35), exactamente los del lienzo: textura, segunda lámina (Alejandrita),
// tornasol, brillo que recorre, destellos que titilan, resplandor interior que late y aurora (Élite).
// Todo dentro de la silueta de la carta. El Bronce no tiene ninguno.

import { StyleSheet, View } from 'react-native';

import type { TierFx } from '../../domain/tierFx';
import { Pulse } from './CardLoops';
import { ShapeBand } from './ShapeFx';
import { Aurora, Glow, Shift } from './TierGlow';
import { TierTexture } from './TierTexture';

const FILL = StyleSheet.absoluteFill;
// [x %, y %, radio] de los destellos del lienzo (radio a escala de la carta grande).
const STARS: [number, number, number][] = [
  [20, 30, 2.4],
  [70, 18, 2.1],
  [82, 62, 2.7],
  [35, 72, 1.8],
  [55, 45, 2.3],
  [12, 55, 2],
];
const HOLO = ['#ff7ad9', '#7ae0ff', '#b6ff7a', '#ffe27a', '#ff7ad9'];

export function TierEffects({ fx, shape }: { fx: TierFx; shape: string }) {
  const half = (seconds: number) => (seconds * 1000) / 2;
  return (
    <>
      {fx.texture ? <TierTexture shape={shape} texture={fx.texture} /> : null}
      {fx.shift ? (
        <Pulse duration={2500} from={0} to={1} style={FILL}>
          <Shift shape={shape} stops={fx.shift} />
        </Pulse>
      ) : null}
      {fx.aurora ? <Aurora shape={shape} /> : null}
      {fx.holo ? (
        <ShapeBand
          shape={shape}
          mode="flow"
          colors={fx.holo.colors ?? HOLO}
          seconds={fx.holo.seconds}
          opacity={fx.holo.opacity}
        />
      ) : null}
      {fx.sweep ? (
        <ShapeBand shape={shape} mode="sweep" colors={[fx.sweep[0]]} seconds={fx.sweep[1]} />
      ) : null}
      {fx.stars ? (
        <Pulse duration={1100} from={0.15} to={1} style={FILL}>
          {STARS.map(([left, top, r]) => (
            <View
              key={`${left}-${top}`}
              style={[
                styles.star,
                {
                  left: `${left}%`,
                  top: `${top}%`,
                  width: r * 2,
                  height: r * 2,
                  borderRadius: r,
                  backgroundColor: fx.stars ?? '#FFFFFF',
                },
              ]}
            />
          ))}
        </Pulse>
      ) : null}
      {fx.pulse ? (
        <Pulse duration={half(fx.pulse[1])} from={0.25} to={0.7} style={FILL}>
          <Glow shape={shape} color={fx.pulse[0]} />
        </Pulse>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  star: { position: 'absolute' },
});
