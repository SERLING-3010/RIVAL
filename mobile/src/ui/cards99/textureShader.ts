// Textura de las Cartas 99: imita el feTurbulence fractalNoise + feColorMatrix de los SVG aprobados.
// El ruido se calcula en coordenadas del viewBox 280 × 400, así no cambia con el tamaño de la carta.
// Uniformes:
//   resolution  ancho y alto del lienzo en puntos (pasa de píxeles al viewBox)
//   tint        color de la textura en RGBA 0–1
//   freq        baseFrequency del SVG (x, y)
//   octaves     numOctaves del SVG (se usan hasta 6)
//   seed        semilla del SVG; desplaza el ruido
import type { Card99Art } from './artTypes';
import type { Vec4 } from '../legend/uniforms';

export type TextureUniforms = {
  resolution: number[];
  tint: Vec4;
  freq: number[];
  octaves: number;
  seed: number;
};

// fBm de ruido de valor; la suma va centrada en 0,5 como el fractalNoise del SVG.
// Alfa = clamp(1,6·n − 0,55, 0, 1), la misma fila del feColorMatrix. Salida premultiplicada.
export const TEXTURE_SKSL = `
uniform float2 resolution;
uniform half4 tint;
uniform float2 freq;
uniform float octaves;
uniform float seed;

float hash(float2 p) {
  p = fract(p * float2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + float2(1.0, 0.0));
  float c = hash(i + float2(0.0, 1.0));
  float d = hash(i + float2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 2.0 - 1.0;
}

half4 main(float2 xy) {
  float2 p = xy * float2(280.0, 400.0) / resolution;
  float2 offset = float2(seed * 17.13, seed * 7.31);
  float sum = 0.0;
  float amp = 1.0;
  float scale = 1.0;
  for (int i = 0; i < 6; i++) {
    if (float(i) < octaves) {
      sum += amp * valueNoise(p * freq * scale + offset);
    }
    amp *= 0.5;
    scale *= 2.0;
  }
  float n = clamp(0.5 + 0.35 * sum, 0.0, 1.0);
  float a = clamp(1.6 * n - 0.55, 0.0, 1.0);
  return half4(tint.rgb * a, a);
}
`;

export const textureUniforms = (art: Card99Art, width: number, height: number): TextureUniforms => ({
  resolution: [width, height],
  tint: [art.tint[0], art.tint[1], art.tint[2], 1],
  freq: [art.freq[0], art.freq[1]],
  octaves: art.octaves,
  seed: art.seed,
});
