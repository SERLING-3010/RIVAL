// Painita: lava viva. Magma que fluye y se retuerce hacia arriba (sin líneas), costra oscura que se
// abre y se cierra, el interior late cada 2,6 s y la franja de luz pasa cada 2,4 s.
import { tierShader } from './common';

export const COLORS = ['#5E1E10', '#B4492B', '#F2A15E'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float g = clamp(dot(uv - 0.5, float2(0.34, 0.94)) + 0.5, 0.0, 1.0);
  float3 col = g < 0.3 ? mix(mix(float3(c2.rgb), float3(c1.rgb), 0.45), float3(c1.rgb), g / 0.3) : mix(float3(c1.rgb), float3(c0.rgb), (g - 0.3) / 0.7);
  float2 p = uv * float2(3.0, 4.2);
  float2 warp = float2(fbm(p + float2(0.0, -time * 0.25)), fbm(p + float2(5.2, 1.3 - time * 0.2)));
  float lava = fbm(p + warp * 2.2 + float2(0.0, -time * 0.35));
  float hot = smoothstep(0.45, 0.75, lava);
  col = mix(col * 0.82, col, smoothstep(0.3, 0.5, lava));
  col += float3(1.0, 0.5, 0.15) * hot * 0.3;
  col += float3(1.0, 0.8, 0.4) * smoothstep(0.7, 0.88, lava) * 0.2;
  float pulse = 0.5 + 0.5 * sin(time * TAU / 2.6);
  float core = exp(-length((uv - float2(0.5, 0.45)) * float2(1.4, 1.0)) * 3.0);
  col += float3(1.0, 0.59, 0.31) * core * pulse * 0.3;
  float k = fract(time / 2.4) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0, 0.82, 0.67) * exp(-band * band * 90.0) * 0.45;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
