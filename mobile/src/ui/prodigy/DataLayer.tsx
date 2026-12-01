// Capa de datos (la de más paralaje): media, posición, etiqueta, karma, nombre y estadísticas,
// con texto de Skia y un contorno oscuro para que se lea sobre la luz. Coordenadas base 280×400.
import { Group, matchFont, Text } from '@shopify/react-native-skia';
import type { SkFont } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { Platform } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import { BASE_W, VOLTAJE } from './palette';
import type { KarmaLook } from './palette';

const DEPTH = 28; // px base por rad: con la inclinación máxima (0,5) se mueve 14 px
const FAMILY = Platform.select({ ios: 'Avenir Next Condensed', default: 'sans-serif-condensed' });
const WHITE = '#FFFFFF';

type Weight = '600' | '700' | '800' | '900';

// matchFont usa las fuentes del sistema; si no hay (entorno de pruebas), la capa no dibuja texto.
const font = (size: number, weight: Weight): SkFont | null => {
  try {
    return matchFont({ fontFamily: FAMILY, fontSize: size, fontWeight: weight });
  } catch {
    return null;
  }
};

type Fonts = { media: SkFont; pos: SkFont; label: SkFont; name: SkFont; stat: SkFont };

function useFonts(): Fonts | null {
  return useMemo(() => {
    const media = font(64, '900');
    const pos = font(24, '800');
    const label = font(15, '800');
    const name = font(32, '900');
    const stat = font(13, '700');
    if (!media || !pos || !label || !name || !stat) return null;
    return { media, pos, label, name, stat };
  }, []);
}

type LineProps = { text: string; f: SkFont; x: number; y: number; halo: string; color?: string; align?: 'left' | 'center' | 'right' };

// Texto con contorno: primero el trazo oscuro, encima el relleno.
function Outlined({ text, f, x, y, halo, color = WHITE, align = 'left' }: LineProps) {
  const w = f.measureText(text).width;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return (
    <>
      <Text x={left} y={y} text={text} font={f} color={halo} style="stroke" strokeWidth={4} strokeJoin="round" />
      <Text x={left} y={y} text={text} font={f} color={color} />
    </>
  );
}

type Props = { look: KarmaLook; tiltX: SharedValue<number>; tiltY: SharedValue<number> };

export function DataLayer({ look, tiltX, tiltY }: Props) {
  const fonts = useFonts();
  const transform = useDerivedValue(() => [
    { translateX: tiltX.value * DEPTH },
    { translateY: tiltY.value * DEPTH },
  ]);
  if (fonts === null) return null;
  const { halo } = look;
  const accent = look.colors[2];
  const mid = BASE_W / 2;
  return (
    <Group transform={transform}>
      <Outlined text={VOLTAJE.media} f={fonts.media} x={34} y={96} halo={halo} />
      <Outlined text={VOLTAJE.position} f={fonts.pos} x={38} y={124} halo={halo} color={accent} />
      <Outlined text={look.tag} f={fonts.label} x={244} y={52} halo={halo} color={accent} align="right" />
      <Outlined text={VOLTAJE.label} f={fonts.label} x={mid} y={262} halo={halo} color={accent} align="center" />
      <Outlined text={VOLTAJE.name} f={fonts.name} x={mid} y={294} halo={halo} align="center" />
      {VOLTAJE.stats.map((line, i) => (
        <Outlined key={line} text={line} f={fonts.stat} x={mid} y={316 + i * 18} halo={halo} align="center" />
      ))}
    </Group>
  );
}
