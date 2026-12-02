// Grandidierita: vidrio de mar turquesa. Rayos de luz que bajan y titilan, líneas de luz de agua en
// movimiento, burbujas que suben y la franja de luz cada 2,6 s.
import { tierShader } from './common';

export const COLORS = ['#2C9C9A', '#5FD3C7', '#BEFFF8'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float g = clamp(dot(uv - 0.5, float2(0.34, 0.94)) + 0.5, 0.0, 1.0);
  float3 col = g < 0.4 ? mix(float3(c2.rgb), float3(c1.rgb), g / 0.4) : mix(float3(c1.rgb), float3(c0.rgb), clamp((g - 0.4) / 0.5, 0.0, 1.0));
  float beams = pow(0.5 + 0.5 * sin(uv.x * 22.0 + uv.y * 4.0 + sin(time * 0.8) * 1.5), 6.0) * (1.0 - uv.y);
  col += float3(0.9, 1.0, 1.0) * beams * 0.2 * (0.7 + 0.3 * sin(time * 2.0 + uv.x * 9.0));
  float2 p = uv * float2(5.0, 7.0);
  float w = sin(p.x * 1.7 + time * 0.8 + sin(p.y * 1.3 + time) * 1.4) * sin(p.y * 1.5 - time * 0.6);
  col += float3(1.0) * pow(1.0 - abs(w), 10.0) * 0.18;
  float2 b = float2(uv.x * 10.0, uv.y * 7.0 + time * 0.5);
  float2 bi = floor(b);
  float bd = length(fract(b) - (float2(hash(bi + 2.0), hash(bi + 6.0)) * 0.6 + 0.2));
  float bub = step(0.82, hash(bi + 9.0)) * (1.0 - smoothstep(0.09, 0.12, bd)) * smoothstep(0.03, 0.07, bd);
  col += float3(1.0) * bub * 0.35;
  float k = fract(time / 2.6) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0, 1.0, 1.0) * exp(-band * band * 90.0) * 0.55;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
