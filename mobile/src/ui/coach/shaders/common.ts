// Piezas compartidas de los fondos animados de las cartas del DT, familia Pizarra (SkSL). Miden 210 × 305
// en el lienzo: pizarrón verde con polvo de tiza, marco de metal (niveles) o de madera (hazañas) y una
// jugada en tiza que se mueve. La formación, la jugada fija y la pestaña siguen en SVG encima.
//   cp(xy)               coordenadas del lienzo (210 × 305)
//   board(p)             el pizarrón con polvo, borrones y motas de tiza que flotan
//   chalk(p, amount)     trazo de tiza: luz con grano
//   ring(r, radius, w)   anillo suave
//   metalRim(col, p, xy) marco de metal con brillo (c0 claro, c1 oscuro); woodRim(col, p, xy) de madera
import { tierShader } from '../../tier/shaders/common';

const COACH = `
float2 cp(float2 xy) {
  return xy / resolution * float2(210.0, 305.0);
}

float3 board(float2 p) {
  float t = clamp((p.x / 210.0 * 0.3 + p.y / 305.0) / 1.09, 0.0, 1.0);
  float3 col = mix(float3(0.180, 0.239, 0.212), float3(0.094, 0.133, 0.118), t);
  col += float3(0.9) * fbm(p / 18.0) * 0.035;
  col += float3(0.9) * smoothstep(0.55, 0.85, fbm(p / 55.0 + 3.0)) * 0.05;
  col += float3(0.95) * sparkle(p * 2.0 + float2(time * 6.0, -time * 4.0), 22.0, 0.1, 0.8) * 0.12;
  return col;
}

float chalk(float2 p, float amount) {
  return amount * (0.55 + 0.45 * hash(floor(p * 1.7)));
}

float ring(float r, float radius, float width) {
  float x = (r - radius) / width;
  return exp(-x * x);
}

float rimDist(float2 xy) {
  return tierRim(xy) * 210.0 / resolution.x;
}

float3 metalRim(float3 col, float2 p, float2 xy) {
  float t = clamp((p.x / 210.0 + p.y / 305.0) * 0.5, 0.0, 1.0);
  float3 m = t < 0.5 ? mix(float3(c0.rgb), float3(c1.rgb), t * 2.0) : mix(float3(c1.rgb), float3(c0.rgb), (t - 0.5) * 2.0);
  float k = fract(time / 4.0) * 2.2 - 0.6;
  float band = (p.x / 210.0 * 0.7 + p.y / 305.0 * 0.3) - k;
  m += float3(1.0) * exp(-band * band * 60.0) * 0.5;
  return mix(col, m, 1.0 - smoothstep(4.0, 5.2, rimDist(xy)));
}

float3 woodRim(float3 col, float2 p, float2 xy) {
  float d = rimDist(xy);
  float grain = fbm(float2(p.x * 0.05 + p.y * 0.05, d * 1.5) + float2(0.0, (p.x - p.y) * 0.12));
  float3 w = float3(0.478, 0.322, 0.196) * (0.75 + 0.45 * grain);
  col *= 1.0 - (1.0 - smoothstep(6.0, 10.0, d)) * 0.3;
  return mix(col, w, 1.0 - smoothstep(6.0, 7.2, d));
}
`;

/** Antepone el preámbulo de las cartas de nivel y las piezas de la Pizarra al cuerpo de un sombreador. */
export const coachShader = (body: string): string => tierShader(COACH + body);
