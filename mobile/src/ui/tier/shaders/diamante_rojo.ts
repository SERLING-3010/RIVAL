// Diamante Rojo: un corazón. Rojos que se mezclan y giran despacio (sin líneas); late dos veces
// seguidas cada 1,8 s, el latido sale del centro en una onda; destellos rosados.
import { tierShader } from './common';

export const COLORS = ['#5A0012', '#B3002A', '#FF5C77'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 d = (xy - resolution * float2(0.5, 0.42)) / resolution.x;
  float rad = length(d);
  float ang = atan(d.y, d.x) + time * 0.1;
  float soft = 0.5 + 0.5 * cos(ang * 3.0) * cos(ang * 2.0 + 1.3);
  float3 col = mix(float3(c1.rgb), float3(c2.rgb), soft * 0.75 * smoothstep(0.0, 0.35, rad));
  col = mix(col, float3(c0.rgb), clamp(rad * 1.1, 0.0, 0.7));
  float veil = fbm(d * 4.0 + float2(time * 0.05, -time * 0.04));
  col *= 0.88 + 0.22 * veil;
  float t = fract(time / 1.8);
  float b1 = (t - 0.08) * 22.0;
  float b2 = (t - 0.26) * 22.0;
  float beat = exp(-b1 * b1) + 0.7 * exp(-b2 * b2);
  float w = (rad - t * 0.9) * 9.0;
  float wave = exp(-w * w) * (1.0 - t);
  col += float3(1.0, 0.16, 0.31) * (beat * 0.35 * exp(-rad * 2.5) + wave * 0.35);
  col += float3(1.0, 0.88, 0.9) * sparkle(xy, 26.0, 0.22, 2.4);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
