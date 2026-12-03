// Piezas compartidas de los fondos animados de las cartas de hazaña (SkSL). Las hazañas miden 200 × 290
// en el lienzo y tienen tres familias: Luz (neón sobre negro), Metal (cepillado) y Lámina (color con
// bandas en las esquinas). Cada carta suma su propio motivo animado detrás del emblema.
//   fp(xy)                        coordenadas del lienzo (200 × 290)
//   diag(p)                       posición 0–1 del degradado diagonal del lienzo
//   metalRamp(t)                  claro, medio, claro, medio, oscuro (c0, c1, c2)
//   featFrame(col, p, xy, tab, rim, glow)  la pestaña de abajo, el filo y su resplandor
//   ring(r, radius, width)        anillo suave
//   dot2(p, c, size)              punto de luz
import { tierShader } from '../../tier/shaders/common';

const FEAT = `
float2 fp(float2 xy) {
  return xy / resolution * float2(200.0, 290.0);
}

float diag(float2 p) {
  return clamp((p.x / 200.0 + p.y / 290.0) * 0.5, 0.0, 1.0);
}

float3 metalRamp(float t) {
  if (t < 0.25) return mix(float3(c0.rgb), float3(c1.rgb), t / 0.25);
  if (t < 0.5) return mix(float3(c1.rgb), float3(c0.rgb), (t - 0.25) / 0.25);
  if (t < 0.75) return mix(float3(c0.rgb), float3(c1.rgb), (t - 0.5) / 0.25);
  return mix(float3(c1.rgb), float3(c2.rgb), (t - 0.75) / 0.25);
}

float3 featFrame(float3 col, float2 p, float2 xy, float3 tab, float3 rim, float glow) {
  col = mix(col, tab, smoothstep(249.5, 250.5, p.y));
  float d = tierRim(xy) * 200.0 / resolution.x;
  col += rim * exp(-d / 6.0) * glow;
  return mix(col, rim, 1.0 - smoothstep(2.2, 3.4, d));
}

float ring(float r, float radius, float width) {
  float x = (r - radius) / width;
  return exp(-x * x);
}

float dot2(float2 p, float2 c, float size) {
  return exp(-length(p - c) / size);
}
`;

/** Antepone el preámbulo de las cartas de nivel y las piezas de hazaña al cuerpo de un sombreador. */
export const featShader = (body: string): string => tierShader(FEAT + body);
