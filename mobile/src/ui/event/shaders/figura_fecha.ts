// Figura de la Fecha: noche de estadio. Azul profundo con bruma que se mueve, luces del estadio
// arriba que titilan y dos reflectores (blanco y celeste) que barren despacio en cruz, sin bordes duros.
import { eventShader } from './common';

export const COLORS = ['#0B2A3A', '#04121A', '#7AE0FF'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float3 col = mix(float3(c0.rgb), float3(c1.rgb), clamp(uv.y / 0.75, 0.0, 1.0));
  float haze = fbm(p / 60.0 + float2(time * 0.05, 0.0));
  col += float3(0.3, 0.6, 0.8) * haze * 0.08;
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1.0 : 1.0;
    float2 src = float2(120.0 - side * 130.0, -40.0);
    float ang = side * (0.45 + 0.18 * sin(time * 0.6 + float(i) * 2.0));
    float2 dir = float2(sin(ang), cos(ang));
    float2 q = p - src;
    float along = dot(q, dir);
    float across = abs(q.x * dir.y - q.y * dir.x);
    float width = 14.0 + along * 0.16;
    float beam = (1.0 - smoothstep(width * 0.4, width, across)) * smoothstep(0.0, 60.0, along) * exp(-along / 380.0);
    float3 tint = i == 0 ? float3(1.0) : float3(c2.rgb);
    col += tint * beam * (0.18 + 0.12 * haze) * (0.8 + 0.2 * sin(time * TAU / 1.5));
  }
  float2 lg = float2(p.x / 12.0, 0.0);
  float2 li = floor(lg);
  float lamp = exp(-length(float2(fract(lg.x) - 0.5, (p.y - 14.0) / 12.0)) * 9.0) * step(0.4, hash(li));
  col += float3(0.85, 0.95, 1.0) * lamp * (0.5 + 0.5 * sin(time * 3.0 + hash(li) * 30.0)) * 0.5;
  col = mix(col, col * 0.6, 1.0 - smoothstep(2.0, 6.0, tierRim(xy)));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
