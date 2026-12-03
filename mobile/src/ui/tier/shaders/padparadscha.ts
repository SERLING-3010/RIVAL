// Zafiro Padparadscha: atardecer de loto. Rayos suaves que giran desde arriba a la izquierda, luz de
// agua (cáusticas) que se mueve y la franja de luz cada 2,8 s.
import { tierShader } from './common';

export const COLORS = ['#E0507A', '#FF9A8B', '#FFD3B6'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float r = length((uv - float2(0.4, 0.3)) / float2(1.1, 0.9));
  float3 col = r < 0.4 ? mix(float3(c2.rgb), float3(c1.rgb), r / 0.4) : mix(float3(c1.rgb), float3(c0.rgb), clamp((r - 0.4) / 0.6, 0.0, 1.0));
  float2 d = uv - float2(0.15, 0.05);
  float a = atan(d.y, d.x) + time * 0.08;
  float rays = pow(0.5 + 0.5 * sin(a * 18.0), 3.0) * (1.0 - smoothstep(0.2, 1.2, length(d)));
  col += float3(1.0, 0.94, 0.88) * rays * 0.14;
  float2 p = uv * float2(6.0, 8.0);
  float wa = sin(p.x * 1.3 + time * 0.9 + sin(p.y * 1.1 + time * 0.6) * 1.5);
  float wb = sin(p.y * 1.2 - time * 0.7 + sin(p.x * 0.9 - time * 0.5) * 1.5);
  col += float3(1.0, 0.95, 0.9) * pow(1.0 - abs(wa * wb), 6.0) * 0.16;
  float k = fract(time / 2.8) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0, 0.95, 0.9) * exp(-band * band * 90.0) * 0.5;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
