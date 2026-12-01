// Carta de leyenda: el lienzo animado de su sombreador y, encima, los textos en React Native
// con un contorno oscuro (textShadow con el color «halo») para que se lean sobre cualquier fondo.
import { StyleSheet, Text, View } from 'react-native';
import type { TextStyle } from 'react-native';

import type { LegendCode } from '../../domain/legendModels';
import { LEGEND_LOOK } from '../../domain/legendModels';
import { LegendCanvas } from './LegendCanvas';
import { LEGEND_SHADERS } from './shaders';

type Props = {
  code: LegendCode;
  media: number;
  position: string;
  name: string;
  attributes: readonly string[];
  width?: number;
  still?: boolean; // sin animación (listas)
};

const BASE_W = 280;
const BASE_H = 400;

export function LegendCard({ code, media, position, name, attributes, width = BASE_W, still }: Props) {
  const look = LEGEND_LOOK[code];
  const { sksl, colors } = LEGEND_SHADERS[code];
  const height = Math.round((width * BASE_H) / BASE_W);
  const k = width / BASE_W;
  // Contorno: sombra sin desplazamiento con el color oscuro de la lámina.
  const ink: TextStyle = {
    color: '#FFFFFF',
    textShadowColor: look.halo,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4 * k,
  };
  const size = (n: number): TextStyle => ({ fontSize: Math.round(n * k) });

  return (
    <View
      testID="legend-card"
      style={[styles.card, { width, height }]}
      accessibilityLabel={`Lámina de leyenda ${look.title}: ${name}, media ${media}`}
    >
      <LegendCanvas sksl={sksl} width={width} height={height} colors={colors} still={still} />
      <View style={[StyleSheet.absoluteFill, { padding: 34 * k }]} pointerEvents="none">
        <View style={styles.top}>
          <View>
            <Text style={[styles.heavy, ink, size(40)]}>{String(media)}</Text>
            <Text style={[styles.bold, ink, size(16)]}>{position}</Text>
          </View>
          <View style={styles.label}>
            <Text style={[styles.heavy, ink, size(15), { color: look.accent }]}>{look.title.toUpperCase()}</Text>
            <Text style={[styles.tag, ink, size(12)]}>{look.tag}</Text>
          </View>
        </View>
        <View style={[styles.bottom, { marginBottom: 46 * k }]}>
          <Text style={[styles.heavy, ink, size(20)]} numberOfLines={1}>
            {name}
          </Text>
          {attributes.map((line) => (
            <Text key={line} style={[styles.bold, ink, size(13)]}>
              {line}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'relative' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  label: { alignItems: 'flex-end', flexShrink: 1, marginLeft: 8 },
  bottom: { marginTop: 'auto', alignItems: 'center' },
  heavy: { fontWeight: '900', letterSpacing: 0.5 },
  bold: { fontWeight: '700' },
  tag: { fontStyle: 'italic', fontWeight: '600' },
});
