// DOBLETE_SERIE: familia Luz, neón sobre negro con el filo que late cada 1,4 s; dos luces que giran una alrededor de la otra.
import { featShader } from './common';

export const COLORS = ['#22C55E', '#10151C', '#030406'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = float3(c0.rgb);
  float3 col = mix(float3(0.063, 0.082, 0.11), float3(0.012, 0.016, 0.024), diag(p));
  col += A * fbm(p / 40.0 + time * 0.05) * 0.05;
  for (int k = 0; k < 2; k++) {
    for (int j = 0; j < 8; j++) {
      float a = (time - float(j) * 0.07) * 2.2 + float(k) * 3.14159;
      float2 o = float2(cos(a) * 44.0, sin(a) * 20.0);
      float fade = 1.0 - float(j) / 8.0;
      col += A * dot2(q, o, j == 0 ? 5.0 : 3.5) * fade * (j == 0 ? 0.9 : 0.3);
    }
  }
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
