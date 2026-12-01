// Escenario de la revelación: velo negro, ráfaga de luz (sombreador propio, detrás de la carta)
// y la carta. La ráfaga solo depende de `burst`, así que en reposo no se redibuja.
import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';

import { colorUniforms } from '../legend/uniforms';
import type { KarmaLook } from './palette';
import { BASE_H, BASE_W } from './palette';
import type { PowerDef } from './powers';
import { ProdigyCard } from './ProdigyCard';
import { PRODIGY_SHADERS } from './shaders';
import type { Reveal } from './useReveal';

type Props = { cardWidth: number; power: PowerDef; look: KarmaLook; reveal: Reveal };

const PAD = 28;

export function RevealStage({ cardWidth, power, look, reveal }: Props) {
  const width = cardWidth + PAD * 2;
  const height = (cardWidth * BASE_H) / BASE_W + PAD * 2;
  const effect = useMemo(() => Skia.RuntimeEffect.Make(PRODIGY_SHADERS.burst), []);
  const palette = useMemo(() => colorUniforms(look.colors), [look]);
  const uniforms = useDerivedValue(
    () => ({ progress: reveal.burst.value, resolution: [width, height], c1: palette.c1, c2: palette.c2 }),
  );
  const veil = useAnimatedStyle(() => ({ opacity: reveal.dark.value }));
  return (
    <View style={[styles.stage, { width, height }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.veil, veil]} pointerEvents="none" />
      {effect ? (
        <Canvas style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
          <Fill>
            <Shader source={effect} uniforms={uniforms} />
          </Fill>
        </Canvas>
      ) : null}
      <ProdigyCard width={cardWidth} power={power} look={look} reveal={reveal} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', borderRadius: 16, overflow: 'hidden' },
  veil: { backgroundColor: '#000000' },
});
