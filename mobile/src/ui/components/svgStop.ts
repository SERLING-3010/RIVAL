// Colores de los degradados SVG. react-native-svg descarta la transparencia de `rgba(...)` en `stopColor`
// y solo usa `stopOpacity` (VERIFICADO EN FUENTE: extractGradient.ts). Sin esto, el brillo que recorre la
// carta, que en el lienzo es transparente en los bordes, se veía como una franja pareja y gruesa.

export interface StopPaint {
  stopColor: string;
  stopOpacity: number;
}

const RGBA = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i;

/** Separa un color CSS en color sin transparencia y opacidad, para un `<Stop>`. */
export function stopPaint(color: string): StopPaint {
  const c = color.trim();
  if (c.toLowerCase() === 'transparent') return { stopColor: '#000000', stopOpacity: 0 };
  const m = RGBA.exec(c);
  if (m) {
    const alpha = m[4] === undefined ? 1 : Math.min(Math.max(Number(m[4]), 0), 1);
    return { stopColor: `rgb(${m[1]},${m[2]},${m[3]})`, stopOpacity: alpha };
  }
  if (/^#[0-9a-f]{8}$/i.test(c)) {
    return { stopColor: c.slice(0, 7), stopOpacity: parseInt(c.slice(7), 16) / 255 };
  }
  return { stopColor: c, stopOpacity: 1 };
}
