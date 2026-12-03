// Escenario de la revelación: velo negro, ráfaga de luz (sombreador propio, detrás de la carta)
// y la carta. La ráfaga solo depende de `burst`, así que en reposo no se redibuja.
// Quien lo usa crea la secuencia con useReveal y decide cuándo llamar a play (p. ej. carta recién ganada).
import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';

import { colorUniforms } from '../legend/uniforms';
import { DEFAULT_WIDTH, resolveCard } from './cardData';
import type { ProdigyCardProps } from './cardData';
import { BASE_H, BASE_W } from './palette';
import { ProdigyFrame } from './ProdigyFrame';
import { PRODIGY_SHADERS } from './shaders';
import type { Reveal } from './useReveal';

type Props = Omit<ProdigyCardProps, 'onRevealed'> & { reveal: Reveal };

const PAD = 28;

export function RevealStage({ reveal, ...props }: Props) {
  const cardWidth = props.width ?? DEFAULT_WIDTH;
  const card = resolveCard(props);
  const width = cardWidth + PAD * 2;
  const height = (cardWidth * BASE_H) / BASE_W + PAD * 2;
  const effect = useMemo(() => Skia.RuntimeEffect.Make(PRODIGY_SHADERS.burst), []);
  const palette = useMemo(() => colorUniforms(card.look.colors), [card.look]);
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
      <ProdigyFrame width={cardWidth} card={card} reveal={reveal} still={props.still} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', borderRadius: 16, overflow: 'hidden' },
  veil: { backgroundColor: '#000000' },
});
