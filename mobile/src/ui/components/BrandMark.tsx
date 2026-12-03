// Sello de RIVAL: el mismo símbolo del ícono (opción B «Noche neón»), para la cabecera de Inicio.
// react-native-svg no aplica filtros de desenfoque de forma fiable: el brillo se imita con un trazo
// ancho y translúcido debajo de cada mitad.

import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors, font } from '../theme';

const HALVES = [
  { d: 'M25 28 L44 50 L25 72', color: '#2BD46B' },
  { d: 'M75 28 L56 50 L75 72', color: '#7BE8A4' },
] as const;

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <View style={styles.row} accessible accessibilityLabel="RIVAL">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="brand-night" cx="50%" cy="30%" r="80%">
            <Stop offset="0" stopColor="#0E2A1C" />
            <Stop offset="0.75" stopColor="#030605" />
          </RadialGradient>
        </Defs>
        <Rect width={100} height={100} rx={24} fill="url(#brand-night)" />
        {HALVES.map((h) => (
          <Path key={`${h.d}-glow`} d={h.d} fill="none" stroke={h.color} strokeOpacity={0.3}
            strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {HALVES.map((h) => (
          <Path key={h.d} d={h.d} fill="none" stroke={h.color} strokeWidth={7}
            strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </Svg>
      <Text style={styles.word}>RIVAL</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  word: { color: colors.text, fontSize: font.title, fontWeight: '900', fontStyle: 'italic', letterSpacing: 0.5 },
});
