// Rompe Récords: el golpe que rompe la marca. Violeta profundo con energía que se arremolina, una onda
// de choque que sale del punto de impacto cada 2,5 s y esquirlas de luz que salen volando (sin grietas).
import { eventShader } from './common';

export const COLORS = ['#4C1D95', '#1E0B3B', '#C4B5FD'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float r0 = length((uv - float2(0.7, 0.3)) / float2(1.2, 0.9));
  float3 col = mix(float3(c0.rgb), float3(c1.rgb), clamp(r0 / 0.7, 0.0, 1.0));
  float2 hit = float2(150.0, 100.0);
  float2 q = p - hit;
  float rad = length(q);
  float ang = atan(q.y, q.x);
  float swirl = fbm(float2(ang * 2.0 + time * 0.3, rad / 40.0 - time * 0.4));
  col += float3(c2.rgb) * swirl * exp(-rad / 120.0) * 0.25;
  float t = fract(time / 2.5);
  float ring = exp(-pow((rad - t * 200.0) / 7.0, 2.0)) * (1.0 - t);
  col += float3(c2.rgb) * ring * 0.6;
  col += float3(1.0, 0.95, 1.0) * exp(-rad / (10.0 + 8.0 * (1.0 - t))) * (0.4 + 0.6 * (1.0 - t));
  for (int i = 0; i < 9; i++) {
    float h = hash(float2(float(i), 3.0));
    float a = h * TAU;
    float dist = (fract(time / 2.5 + h * 0.3) * 160.0);
    float2 c = hit + float2(cos(a), sin(a)) * dist;
    float2 d = rotate(p - c, a) * float2(0.5, 2.0);
    col += float3(0.86, 0.8, 1.0) * exp(-dot(d, d) / 6.0) * (1.0 - dist / 160.0);
  }
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
