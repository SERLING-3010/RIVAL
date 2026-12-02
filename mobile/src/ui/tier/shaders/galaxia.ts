// Galaxia: una galaxia espiral real, inclinada. Núcleo dorado, dos brazos azulados con cúmulos de
// estrellas jóvenes y franjas oscuras de polvo, rotación diferencial lenta (el centro gira más rápido),
// campo de estrellas de varios tamaños y colores, galaxias lejanas y un marco del negro del espacio.
import { tierShader } from './common';

export const COLORS = ['#020309', '#2BD46B', '#7A7CFF'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float3 col = mix(float3(0.01, 0.012, 0.03), float3(0.025, 0.03, 0.07), uv.y);
  // Estrellas de fondo: puntos de varios tamaños y colores que titilan apenas.
  for (int L = 0; L < 2; L++) {
    float sc = L == 0 ? 7.0 : 17.0;
    float2 g = xy / sc;
    float2 gi = floor(g) + float(L) * 31.0;
    float h = hash(gi);
    float2 c = float2(hash(gi + 1.3), hash(gi + 7.1)) * 0.8 + 0.1;
    float r = length(fract(g) - c) * sc;
    float size = L == 0 ? 0.6 : 1.1;
    float on = step(L == 0 ? 0.82 : 0.9, h);
    float3 tint = mix(float3(1.0, 0.85, 0.7), float3(0.75, 0.85, 1.0), hash(gi + 3.0));
    col += tint * on * exp(-r * r / (size * size)) * (0.6 + 0.4 * sin(time * 2.0 + h * 50.0));
  }
  // Galaxias lejanas: manchitas ovaladas tenues.
  float2 fg = xy / 60.0;
  float2 fi = floor(fg);
  float2 fq = rotate(fract(fg) - 0.5, hash(fi) * TAU) * float2(1.0, 2.6);
  col += float3(0.8, 0.75, 0.95) * step(0.85, hash(fi + 8.0)) * exp(-dot(fq, fq) * 400.0) * 0.5;
  // La galaxia: inclinada 55 %, girada 30°.
  float2 d = rotate((xy - resolution * float2(0.5, 0.46)) / resolution.x, 0.52);
  d.y /= 0.5;
  float rad = length(d);
  float a = atan(d.y, d.x) + time * 0.06 / (rad * 6.0 + 0.4);
  float spiral = a - log(rad + 0.001) * 2.4;
  float arm = pow(0.5 + 0.5 * cos(2.0 * spiral), 3.0);
  float disk = exp(-rad * 4.2);
  float grain = fbm(float2(spiral * 2.0, rad * 18.0));
  float arms = arm * disk * (0.45 + 0.9 * grain);
  float lane = pow(0.5 + 0.5 * cos(2.0 * spiral - 0.7), 8.0) * smoothstep(0.04, 0.14, rad) * exp(-rad * 3.5);
  float knots = smoothstep(0.72, 0.9, noise(float2(spiral * 5.0, rad * 45.0))) * arm * disk;
  float bulge = exp(-rad * rad * 420.0) * 1.3 + exp(-rad * 16.0) * 0.55;
  col += float3(0.62, 0.72, 1.0) * arms * 1.15;
  col += float3(0.55, 0.75, 1.0) * knots * 0.9;
  col += float3(1.0, 0.62, 0.75) * knots * step(0.6, hash(floor(float2(spiral * 5.0, rad * 45.0)))) * 0.35;
  col += float3(0.55, 0.6, 0.8) * exp(-rad * 2.6) * 0.14;
  col += float3(1.0, 0.86, 0.6) * bulge;
  col *= 1.0 - lane * 0.75 * (0.6 + 0.4 * grain);
  // Marco del mismo negro del espacio: un borde apenas más oscuro, sin color.
  col = mix(col, float3(0.008, 0.01, 0.025), 1.0 - smoothstep(4.0, 6.0, tierRim(xy)));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
