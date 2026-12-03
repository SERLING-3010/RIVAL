// Serendibita: mar de noche. Azul petróleo con una nebulosa que se mueve, estrellas que titilan, una
// estrella fugaz cada 5 s y la franja de luz azulada cada 3,4 s.
import { tierShader } from './common';

export const COLORS = ['#050C14', '#0B2433', '#1D4F5A'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float r = length((uv - float2(0.3, 0.2)) / float2(1.2, 0.9));
  float3 col = r < 0.55 ? mix(float3(c2.rgb), float3(c1.rgb), r / 0.55) : mix(float3(c1.rgb), float3(c0.rgb), clamp((r - 0.55) / 0.45, 0.0, 1.0));
  col += float3(0.25, 0.6, 0.7) * smoothstep(0.5, 0.85, fbm(uv * 3.0 + float2(time * 0.03, time * 0.02))) * 0.25;
  col += float3(0.75, 0.94, 1.0) * sparkle(xy, 18.0, 0.3, 1.6);
  float n = floor(time / 5.0);
  float t = fract(time / 5.0);
  float2 start = float2(0.55 + 0.4 * hash(float2(n, 1.0)), 0.08 + 0.3 * hash(float2(n, 2.0)));
  float2 dir = normalize(float2(-0.5, 0.35) * resolution);
  float2 head = start * resolution + dir * t * resolution.x * 1.6;
  float2 rel = xy - head;
  float along = dot(rel, -dir);
  float across = abs(dot(rel, float2(-dir.y, dir.x)));
  float trail = step(0.0, along) * exp(-along / 40.0) * exp(-across / 1.2) * (1.0 - smoothstep(0.25, 0.4, t));
  col += float3(0.85, 0.95, 1.0) * trail * 1.2;
  float k = fract(time / 3.4) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(0.5, 0.72, 0.79) * exp(-band * band * 90.0) * 0.35;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
