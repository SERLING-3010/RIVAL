// Dupla: dos que se entienden. Verde azulado con dos luces lima que giran una alrededor de la otra
// dejando estela, ondas suaves que salen del centro y la muesca del lienzo en el borde derecho.
import { eventShader } from './common';

export const COLORS = ['#14B8A6', '#0F766E', '#134E4A'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float t = cssT(xy, 160.0);
  float3 col = t < 0.55 ? mix(float3(c0.rgb), float3(c1.rgb), t / 0.55) : mix(float3(c1.rgb), float3(c2.rgb), (t - 0.55) / 0.45);
  float2 center = float2(176.0, 96.0);
  float rc = length(p - center);
  col += float3(0.75, 0.95, 0.4) * exp(-pow(fract(rc / 50.0 - time * 0.3) - 0.5, 2.0) * 40.0) * exp(-rc / 90.0) * 0.12;
  for (int k = 0; k < 2; k++) {
    for (int j = 0; j < 8; j++) {
      float lag = float(j) * 0.08;
      float a = (time - lag) * 1.6 + float(k) * 3.14159;
      float2 o = center + float2(cos(a) * 40.0, sin(a) * 18.0);
      float fade = 1.0 - float(j) / 8.0;
      col += float3(0.75, 0.95, 0.4) * exp(-length(p - o) / (j == 0 ? 6.0 : 4.0)) * fade * (j == 0 ? 0.9 : 0.25);
    }
  }
  col = mix(col, float3(0.024, 0.07, 0.047), 1.0 - smoothstep(15.0, 16.5, length(p - float2(240.0, 144.0))));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
