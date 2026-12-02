// Once de la Temporada: la cancha al cerrar la liga. Verde con franjas anchas de césped cortado que
// respiran, laurel dorado que brilla de hoja en hoja y hojas doradas que caen despacio.
import { eventShader } from './common';

export const COLORS = ['#0E5A34', '#0B4E2D', '#F6DE92'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float3 col = mix(float3(c0.rgb), float3(c1.rgb), uv.y);
  float stripe = 0.5 + 0.5 * sin(p.y / 340.0 * TAU * 4.0);
  col *= 0.92 + 0.12 * smoothstep(0.2, 0.8, stripe);
  col *= 0.95 + 0.08 * fbm(p / 25.0);
  col = mix(col, float3(c2.rgb), laurel(p, float2(110.0, 34.0), 1.15, time) * 0.6);
  float2 fp = p + float2(sin(time * 0.7 + p.y / 40.0) * 6.0, -time * 12.0);
  float2 fg = fp / 34.0;
  float2 fi = floor(fg);
  float2 fq = rotate(fract(fg) - 0.5, hash(fi) * TAU + time) * float2(1.0, 2.4);
  col += float3(c2.rgb) * step(0.82, hash(fi + 3.0)) * exp(-dot(fq, fq) * 120.0) * 0.7;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
