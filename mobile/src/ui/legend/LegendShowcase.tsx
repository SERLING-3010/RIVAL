// Lámina de leyenda lista para vitrina: sobre fondo oscuro (el «halo» de la lámina) para que Fantasma,
// de sombreador casi transparente, nunca desaparezca. En Bajo Cero (HIELO) el contenedor tirita al final
// de cada ciclo de 6 s; con «reducir movimiento» no se anima nada.
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  cancelAnimation,
  createAnimatedComponent,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { CardFaceData } from '../../domain/cardModels';
import { legendAttributes } from '../../domain/legendFace';
import type { LegendCode } from '../../domain/legendModels';
import { LEGEND_LOOK } from '../../domain/legendModels';
import { LegendCard } from './LegendCard';

const AnimatedView = createAnimatedComponent(View);
const CYCLE_MS = 6000;
const SHAKE_MS = 60;

type Props = { code: LegendCode; face: CardFaceData; width?: number; still?: boolean };

export function LegendShowcase({ code, face, width = 280, still = false }: Props) {
  const reduce = useReducedMotion();
  const shake = useSharedValue(0);
  const shivers = code === 'LEYENDA_HIELO' && !reduce && !still;

  useEffect(() => {
    if (!shivers) return undefined;
    const hit = (v: number) => withTiming(v, { duration: SHAKE_MS });
    shake.value = withRepeat(
      withSequence(
        withTiming(0, { duration: CYCLE_MS - 6 * SHAKE_MS }), // quieta hasta el final del ciclo
        hit(1), hit(-1), hit(1), hit(-1), hit(1), hit(0),
      ),
      -1,
    );
    return () => cancelAnimation(shake);
  }, [shivers, shake]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value * 2 }, { rotate: `${shake.value * 0.8}deg` }],
  }));

  return (
    <View style={[styles.back, { backgroundColor: LEGEND_LOOK[code].halo, width }]}>
      <AnimatedView style={style}>
        <LegendCard
          code={code}
          media={face.media}
          position={face.position}
          name={face.name}
          attributes={legendAttributes(face.stats)}
          width={width}
          still={still}
        />
      </AnimatedView>
    </View>
  );
}

const styles = StyleSheet.create({ back: { borderRadius: 14, overflow: 'hidden' } });
