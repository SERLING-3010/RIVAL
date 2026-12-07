// Datos de la Carta 99 en texto de Skia (viewBox 280×400), con la disposición de las demás
// láminas: media arriba a la izquierda, la sigla debajo y el nombre centrado abajo, achicado hasta
// caber dentro del marco. Todo en el negro de la silueta, con un filo claro tenue para que se lea
// sobre el carboncillo.
import { Group, matchFont, Text } from '@shopify/react-native-skia';
import type { SkFont } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { Platform } from 'react-native';

import { card99Lines, titleFontSize } from '../../domain/cards99Face';
import type { Position99 } from '../../domain/cards99Models';

const FAMILY = Platform.select({ ios: 'Avenir Next Condensed', default: 'sans-serif-condensed' });
const INK = '#0A0703'; // el color de la silueta
const EDGE = 'rgba(255, 255, 255, 0.22)';
const MID = 140;
// Ancho máximo del nombre: dentro del marco, donde el escudo empieza a cerrarse (x 50..230).
const MAX_TITLE_W = 180;
const TITLE_Y = 318;

type Weight = '800' | '900';

// matchFont usa las fuentes del sistema; si no hay (entorno de pruebas), no se dibuja texto.
const font = (size: number, weight: Weight): SkFont | null => {
  try {
    return matchFont({ fontFamily: FAMILY, fontSize: size, fontWeight: weight });
  } catch {
    return null;
  }
};

type Props = { title: string; position: Position99; media: number | null };
type LineProps = { text: string; f: SkFont; x: number; y: number };

function Outlined({ text, f, x, y }: LineProps) {
  return (
    <>
      <Text x={x} y={y} text={text} font={f} color={EDGE} style="stroke" strokeWidth={2} strokeJoin="round" />
      <Text x={x} y={y} text={text} font={f} color={INK} />
    </>
  );
}

export function Card99Text({ title, position, media }: Props) {
  const fonts = useMemo(() => {
    const big = font(40, '900');
    const abbr = font(16, '800');
    const lines = card99Lines({ title, position, media });
    const upper = lines[lines.length - 1] ?? '';
    const size = titleFontSize((s) => font(s, '900')?.measureText(upper).width ?? 0, MAX_TITLE_W, 22, 12);
    const name = font(size, '900');
    return big && abbr && name ? { big, abbr, name, lines } : null;
  }, [title, position, media]);
  if (fonts === null) return null;
  const { lines } = fonts;
  const titleLine = lines[lines.length - 1] ?? '';
  const abbrLine = lines[lines.length - 2] ?? '';
  const mediaLine = lines.length > 2 ? lines[0] : undefined;
  const left = MID - fonts.name.measureText(titleLine).width / 2;
  return (
    <Group>
      {mediaLine === undefined ? null : <Outlined text={mediaLine} f={fonts.big} x={38} y={78} />}
      <Outlined text={abbrLine} f={fonts.abbr} x={40} y={97} />
      <Outlined text={titleLine} f={fonts.name} x={left} y={TITLE_Y} />
    </Group>
  );
}
