// Élite: aurora verde que ondula en cortinas sobre la noche, chispas doradas que suben y marco de
// neón que late cada 2,2 s.
import { tierShader } from './common';

export const COLORS = ['#030605', '#0E2A1C', '#2BD46B'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float r = length((uv - float2(0.5, 0.0)) / float2(1.2, 0.8));
  float3 col = mix(float3(c1.rgb), float3(c0.rgb), clamp(r / 0.7, 0.0, 1.0));
  float wave = sin(uv.x * 6.0 + time * 0.7) * 0.06 + fbm(float2(uv.x * 3.0, time * 0.15)) * 0.12;
  float curtain = smoothstep(0.0, 0.25, uv.y - 0.08 - wave) * (1.0 - smoothstep(0.25, 0.7, uv.y - wave));
  float folds = 0.5 + 0.5 * sin(uv.x * 40.0 + fbm(uv * 4.0 + time * 0.2) * 6.0);
  col += float3(c2.rgb) * curtain * (0.25 + 0.4 * folds) * 0.7;
  col += float3(0.96, 0.87, 0.57) * sparkle(xy + float2(0.0, time * 14.0), 20.0, 0.2, 2.0);
  float d = tierRim(xy);
  float pulse = 0.6 + 0.4 * sin(time * TAU / 2.2);
  col = mix(col, float3(0.45, 1.0, 0.65), (1.0 - smoothstep(1.5, 3.0, d)) * pulse);
  col += float3(c2.rgb) * exp(-d / 7.0) * 0.5 * pulse;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
