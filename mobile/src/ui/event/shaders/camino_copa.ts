// Camino a la Copa: noche negra con el cuadro de la copa. La línea dorada del recorrido brilla y una luz
// corre por ella hasta el siguiente rival, que late esperando; un trofeo de luz arriba respira.
import { eventShader } from './common';

export const COLORS = ['#1C1C1C', '#0A0A0A', '#F6DE92'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float3 col = mix(float3(c0.rgb), float3(c1.rgb), uv.y);
  col += float3(c2.rgb) * exp(-length((p - float2(120.0, 70.0)) / float2(1.0, 1.2)) / 60.0) * (0.08 + 0.04 * sin(time * 1.5));
  float dy = abs(p.y - 155.0);
  float onLine = step(24.0, p.x) * step(p.x, 216.0);
  float done = step(p.x, 88.0);
  col = mix(col, float3(0.23), (1.0 - smoothstep(0.5, 1.5, dy)) * onLine * (1.0 - done));
  col = mix(col, float3(c2.rgb), (1.0 - smoothstep(0.5, 1.5, dy)) * onLine * done);
  float run = 25.0 + fract(time / 2.4) * 120.0;
  col += float3(c2.rgb) * exp(-length(float2(p.x - run, dy)) / 6.0) * step(p.x, 147.0) * 0.9;
  for (int i = 0; i < 4; i++) {
    float2 c = float2(float(i) * 61.33 + 25.0, 156.0);
    float r = length(p - c);
    float lit = i < 2 ? 1.0 : 0.0;
    float next = i == 2 ? 0.5 + 0.5 * sin(time * 4.0) : 0.0;
    float3 fill = lit > 0.5 ? float3(c2.rgb) : float3(0.16);
    col = mix(col, fill, 1.0 - smoothstep(5.0, 6.0, r));
    col = mix(col, lit > 0.5 ? float3(c2.rgb) : float3(0.29), (1.0 - smoothstep(0.8, 1.6, abs(r - 6.0))) * (1.0 - lit));
    col += float3(c2.rgb) * exp(-r / 8.0) * (lit * 0.25 + next * 0.5);
  }
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
