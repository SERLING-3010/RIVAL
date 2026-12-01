// Eclipse: una luna cruza el sol cada 8 s; al taparlo el cielo se oscurece y aparece un anillo
// de corona cuya fuerza depende de la distancia entre los centros, con rayos que giran (30 s).
import { shader } from './noise';

export const COLORS = ['#0A0A18', '#FFC24A', '#FFE7A0'] as const; // cielo, sol, corona

export const SKSL = shader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float3 sky = float3(c0.rgb);
  float3 sun = float3(c1.rgb);
  float3 corona = float3(c2.rgb);

  float radius = resolution.x * 0.2;
  float2 sunC = resolution * float2(0.5, 0.4);
  float cycle = fract(time / 8.0);
  float2 moonC = sunC + float2((cycle * 2.0 - 1.0) * resolution.x * 0.62, 0.0);

  // Cobertura: 1 con los discos alineados, 0 cuando ya no se tocan.
  float cover = 1.0 - clamp(abs(moonC.x - sunC.x) / (2.0 * radius), 0.0, 1.0);
  float dark = 0.55 * smoothstep(0.5, 1.0, cover);

  float2 d = xy - sunC;
  float ds = length(d);
  float3 col = mix(sky, sun * 0.18, uv.y * 0.7);
  col += sun * exp(-max(ds - radius, 0.0) / (radius * 0.35)) * 0.45;
  float disc = (1.0 - smoothstep(radius - 1.5, radius, ds));
  col = mix(col, mix(float3(1.0, 0.97, 0.85), sun, ds / radius), disc);

  float moon = (1.0 - smoothstep(radius * 1.02 - 1.5, radius * 1.02, length(xy - moonC)));
  col = mix(col, sky * 0.6, moon);
  col *= 1.0 - dark;

  // Corona: anillo justo fuera del sol, con rayos de fbm que giran despacio.
  float2 dir = rotate(d / max(ds, 1.0), time * TAU / 30.0);
  float rays = fbm(dir * 3.0 + 5.0);
  float ring = exp(-abs(ds - radius * 1.06) / (radius * (0.06 + 0.12 * rays)));
  col += corona * ring * smoothstep(0.6, 1.0, cover) * 1.2;
  return half4(half3(col), 1.0);
}
`);
