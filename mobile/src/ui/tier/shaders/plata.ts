// Plata: acero cepillado. Las bandas plateadas del lienzo ondulan apenas como un espejo, el grano
// del cepillado es suave (sin líneas), un brillo frío respira y la franja de luz pasa cada 5 s.
import { tierShader } from './common';

export const COLORS = ['#FFFFFF', '#A9B3BA', '#8C979E'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float t = cssT(xy, 150.0) + 0.03 * sin(uv.y * 5.0 + time * 0.6);
  float3 mid = float3(0.949, 0.961, 0.969);
  float3 col = t < 0.35 ? mix(float3(c0.rgb), float3(c1.rgb), t / 0.35)
             : (t < 0.55 ? mix(float3(c1.rgb), mid, (t - 0.35) / 0.2) : mix(mid, float3(c2.rgb), (t - 0.55) / 0.45));
  float brushed = fbm(float2(uv.x * 2.0, uv.y * 60.0) + float2(time * 0.02, 0.0));
  col *= 0.96 + 0.05 * brushed;
  col += float3(0.85, 0.92, 1.0) * exp(-length((uv - float2(0.3, 0.25)) * float2(1.0, 1.3)) * 3.0) * (0.08 + 0.05 * sin(time * 1.1));
  float k = fract(time / 5.0) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0) * exp(-band * band * 90.0) * 0.4;
  col = mix(col, col * 0.78, 1.0 - smoothstep(1.5, 4.0, tierRim(xy)));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
