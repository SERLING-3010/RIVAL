// Diamante Fantasía: tornasol de capa fina (como aceite sobre agua) que fluye en azul y rosa, facetas
// que captan la luz y destellos blancos.
import { tierShader } from './common';

export const COLORS = ['#8EC5FF', '#C8E2FF', '#FF8EC8'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float g = clamp(dot(uv - 0.5, float2(0.7, 0.7)) + 0.5, 0.0, 1.0);
  float3 col = g < 0.5 ? mix(float3(c0.rgb), float3(c1.rgb), g / 0.5) : mix(float3(1.0, 0.784, 0.902), float3(c2.rgb), (g - 0.5) / 0.5);
  float film = fbm(uv * 3.0 + float2(time * 0.07, -time * 0.05));
  float3 holo = 0.5 + 0.5 * cos(TAU * (film * 1.6 + uv.y * 0.4 + time * 0.08 + float3(0.0, 0.33, 0.67)));
  col = mix(col, holo, 0.28);
  float3 f = facet(float2(uv.x * resolution.x / resolution.y, uv.y) * 4.0);
  col += float3(1.0) * lightOn(f.xy, spinLight(8.0), 5.0) * 0.22;
  col += float3(1.0) * sparkle(xy, 24.0, 0.22, 2.2);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
