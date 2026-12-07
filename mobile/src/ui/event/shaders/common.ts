// Piezas compartidas de los fondos animados de las cartas de evento (SkSL), encima de las de nivel.
// Las cartas de evento miden 240 × 340 en el lienzo: `ev(xy)` lleva el píxel a esa caja.
//   ev(xy)                       coordenadas del lienzo (240 × 340)
//   sweepBand(uv, seconds)       la franja de luz que cruza la carta
//   laurel(p, origin, scale, t)  laurel de hojas (0–1) como el del lienzo, con brillo que corre
import { tierShader } from '../../tier/shaders/common';

const EVENT = `
float2 ev(float2 xy) {
  return xy / resolution * float2(240.0, 340.0);
}

float sweepBand(float2 uv, float seconds) {
  float k = fract(time / seconds) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  return exp(-band * band * 90.0);
}

float laurel(float2 p, float2 origin, float scale, float t) {
  float2 l = (p - origin) / scale;
  float best = 0.0;
  for (int s = 0; s < 2; s++) {
    float side = s == 0 ? -1.0 : 1.0;
    for (int i = 0; i < 7; i++) {
      float th = 0.3 + float(i) * 0.26;
      float2 c = float2(60.0 + side * 46.0 * sin(th), 40.0 + 46.0 * cos(th));
      float2 tg = normalize(float2(side * cos(th), -sin(th)));
      float2 q = l - c;
      float2 r = float2(dot(q, tg), dot(q, float2(-tg.y, tg.x)));
      float leaf = 1.0 - smoothstep(0.75, 1.0, length(r / float2(8.0, 3.4)));
      float shine = 0.75 + 0.25 * sin(t * 2.0 - float(i) * 0.8);
      best = max(best, leaf * shine);
    }
  }
  return best;
}
`;

/** Antepone el preámbulo de las cartas de nivel y las piezas de evento al cuerpo de un sombreador. */
export const eventShader = (body: string): string => tierShader(EVENT + body);
