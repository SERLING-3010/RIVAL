// Cara completa de una Carta 99: el lienzo quieto de Skia y, encima, los textos en React Native
// (media, sigla, «99», título y «CARTA 99») con contorno oscuro. Medidas del viewBox 280 × 400.
import { StyleSheet, Text, View } from 'react-native';
import type { TextStyle } from 'react-native';

import { POSITION_ABBR, titleSize } from '../../domain/cards99Face';
import type { Position99 } from '../../domain/cards99Models';
import { Card99Canvas } from './Card99Canvas';
import { CARD99_ART, hasArt } from './art';

type Props = { code: string; title: string; position: Position99; media: number | null; width?: number };

const BASE_W = 280;
const BASE_H = 400;
const INK = '#05060A';
const GOLD = '#F7D774';
const ASCENT = 0.8; // la línea base cae a ~80 % del alto de línea

export function Card99Face({ code, title, position, media, width = BASE_W }: Props) {
  if (!hasArt(code)) return null;
  const art = CARD99_ART[code];
  if (!art) return null;
  const k = width / BASE_W;
  const height = Math.round((width * BASE_H) / BASE_W);
  const ink: TextStyle = {
    color: '#FFFFFF',
    textShadowColor: INK,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4 * k,
  };
  // Texto con la línea base en y: se coloca por su borde superior.
  const at = (size: number, y: number): TextStyle => ({
    position: 'absolute',
    fontSize: size * k,
    lineHeight: size * k,
    top: (y - size * ASCENT) * k,
  });
  const left = (x: number): TextStyle => ({ left: x * k });
  const centered = (cx: number, w: number): TextStyle => ({
    left: (cx - w / 2) * k,
    width: w * k,
    textAlign: 'center',
  });
  const size = titleSize(title);
  const label = media === null ? `Carta 99 ${title}` : `Carta 99 ${title}, media ${media}`;

  return (
    <View testID="card99-face" style={{ width, height }} accessibilityLabel={label}>
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Card99Canvas art={art} width={width} height={height} />
      </View>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {media !== null && <Text style={[styles.heavy, ink, at(56, 70), left(34)]}>{String(media)}</Text>}
        <Text style={[styles.bold, ink, at(18, 92), left(36), { color: GOLD }]}>{POSITION_ABBR[position]}</Text>
        <Text style={[styles.bold, ink, at(22, 58), centered(234, 60), { color: GOLD }]}>99</Text>
        <Text
          style={[styles.heavy, ink, at(size, 334), centered(BASE_W / 2, 240)]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {title.toUpperCase()}
        </Text>
        <Text style={[styles.bold, ink, at(11, 356), centered(BASE_W / 2, 240), styles.tag]}>CARTA 99</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heavy: { fontWeight: '800' },
  bold: { fontWeight: '700' },
  tag: { color: GOLD, letterSpacing: 2 },
});
