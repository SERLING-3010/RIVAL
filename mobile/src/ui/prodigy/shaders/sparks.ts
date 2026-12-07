// Capa de partículas: cientos de chispas calculadas en la GPU por celdas. Cada celda de una
// rejilla que sube decide (hash) si tiene chispa, con su fase, vaivén, caída leve y desvanecido.
// Dos rejillas (15 px y 9 px) con distinta profundidad de paralaje. Se mezcla en «screen».
import { CARD_UNIFORMS, COMMON } from './common';

export const SPARKS_SKSL = `${CARD_UNIFORMS}
uniform half4 c1;
uniform half4 c2;
${COMMON}
float sparkLayer(float2 xy, float size, float speed, float seed) {
  float column = floor(xy.x / size);
  float rise = time * speed * (0.6 + 0.8 * hash(float2(column, seed)));
  float2 g = float2(xy.x, xy.y + rise * size);
  float2 cell = floor(g / size);
  float2 f = fract(g / size);
  float h = hash(cell + seed);
  if (h < 0.45) { return 0.0; }
  float h2 = hash(cell * 1.7 + seed + 3.1);
  float life = fract(time * (0.35 + 0.5 * h2) + h * 7.0);
  float2 pos = float2(0.25 + 0.5 * h2, 0.3 + 0.4 * h);
  pos.x += 0.12 * sin(time * 2.0 + h * 20.0);
  pos.y += 0.25 * life * life - 0.1 * life;
  float d = length((f - pos) * size);
  float rad = 0.6 + 1.2 * h2;
  float fade = sin(3.14159 * life);
  return (exp(-d * d / (rad * rad)) + 0.25 * exp(-d / (rad * 1.8))) * fade * fade;
}

half4 main(float2 xy) {
  float a = sparkLayer(xy + tilt * 22.0, 15.0, 1.4, 1.0);
  float b = sparkLayer(xy + tilt * 12.0, 9.0, 0.9, 7.0) * 0.7;
  float bias = 0.55 + 0.6 * (xy.y / resolution.y);
  float s = (a + b) * bias * ignite;
  float3 col = float3(c1.rgb) * s * 1.3 + float3(c2.rgb) * smoothstep(0.5, 1.0, s) * 0.8;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
