// Bronce: metal fundido. El degradado cobrizo del lienzo con el grano del metal martillado y una pátina
// suave; una luz cálida y lenta (7 s) recorre la carta como un reflejo. Sin franja ni destellos: es la
// carta de entrada y el lienzo no le da brillo.
import { tierShader } from './common';

export const COLORS = ['#D9A374', '#A26B3F', '#8A5A35'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float t = cssT(xy, 160.0);
  float3 col = t < 0.55 ? mix(float3(c0.rgb), float3(c1.rgb), t / 0.55) : mix(float3(c1.rgb), float3(c2.rgb), (t - 0.55) / 0.45);
  float hammer = fbm(uv * float2(9.0, 13.0));
  col *= 0.93 + 0.12 * hammer;
  float patina = smoothstep(0.55, 0.8, fbm(uv * 3.0 + 7.0));
  col = mix(col, col * float3(0.85, 0.95, 0.9), patina * 0.25);
  float2 light = float2(0.5 + 0.35 * cos(time * TAU / 7.0), 0.45 + 0.3 * sin(time * TAU / 7.0));
  float glow = exp(-length((uv - light) * float2(1.0, 1.4)) * 3.2);
  col += float3(1.0, 0.78, 0.55) * glow * 0.3;
  col = mix(col, col * 0.7, 1.0 - smoothstep(2.0, 5.0, tierRim(xy)));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
