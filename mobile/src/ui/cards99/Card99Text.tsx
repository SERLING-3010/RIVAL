// Datos de la Carta 99 en texto de Skia (viewBox 280×400), con la disposición de las demás
// láminas: media grande arriba a la izquierda, la sigla debajo en el color de la carta y el
// título centrado abajo, achicado hasta caber dentro del marco. Contorno oscuro para que se lea.
import { Group, matchFont, Text } from '@shopify/react-native-skia';
import type { SkFont } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { Platform } from 'react-native';

import { card99Lines, titleFontSize } from '../../domain/cards99Face';
import type { Position99 } from '../../domain/cards99Models';

const FAMILY = Platform.select({ ios: 'Avenir Next Condensed', default: 'sans-serif-condensed' });
const HALO = '#05060A';
const WHITE = '#FFFFFF';
const MID = 140;
// Ancho máximo del título: entre los adornos de las esquinas de abajo (x 50..230).
const MAX_TITLE_W = 180;
const TITLE_Y = 322;

type Weight = '800' | '900';

// matchFont usa las fuentes del sistema; si no hay (entorno de pruebas), no se dibuja texto.
const font = (size: number, weight: Weight): SkFont | null => {
  try {
    return matchFont({ fontFamily: FAMILY, fontSize: size, fontWeight: weight });
  } catch {
    return null;
  }
};

type Props = { title: string; position: Position99; media: number | null; accent: string };
type LineProps = { text: string; f: SkFont; x: number; y: number; color: string };

function Outlined({ text, f, x, y, color }: LineProps) {
  return (
    <>
      <Text x={x} y={y} text={text} font={f} color={HALO} style="stroke" strokeWidth={4} strokeJoin="round" />
      <Text x={x} y={y} text={text} font={f} color={color} />
    </>
  );
}

export function Card99Text({ title, position, media, accent }: Props) {
  const fonts = useMemo(() => {
    const big = font(56, '900');
    const abbr = font(22, '800');
    const lines = card99Lines({ title, position, media });
    const upper = lines[lines.length - 1] ?? '';
    const size = titleFontSize((s) => font(s, '900')?.measureText(upper).width ?? 0, MAX_TITLE_W, 30, 14);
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
      {mediaLine === undefined ? null : <Outlined text={mediaLine} f={fonts.big} x={36} y={92} color={WHITE} />}
      <Outlined text={abbrLine} f={fonts.abbr} x={39} y={118} color={accent} />
      <Outlined text={titleLine} f={fonts.name} x={left} y={TITLE_Y} color={WHITE} />
    </Group>
  );
}
