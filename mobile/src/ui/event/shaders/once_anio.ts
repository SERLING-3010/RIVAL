// Once del Año: carta de perla con filo dorado. Blanco y crema con un brillo nacarado que corre,
// estrellas doradas que titilan, el filo de oro que brilla al pasar la franja blanca cada 3,4 s.
import { eventShader } from './common';

export const COLORS = ['#FFFFFF', '#ECE6D8', '#D9CFB8'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float t = cssT(xy, 160.0);
  float3 col = t < 0.55 ? mix(float3(c0.rgb), float3(c1.rgb), t / 0.55) : mix(float3(c1.rgb), float3(c2.rgb), (t - 0.55) / 0.45);
  float s = uv.x * 0.6 + uv.y * 0.8 - time * 0.12;
  float3 pearl = 0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)));
  col = mix(col, col * 0.9 + pearl * 0.1, 0.5 + 0.5 * sin(s * TAU + fbm(uv * 3.0) * 3.0));
  col += float3(0.79, 0.6, 0.21) * sparkle(xy, 24.0, 0.3, 2.6) * 0.9;
  float shine = sweepBand(uv, 3.4);
  col += float3(1.0) * shine * 0.5;
  float d = tierRim(xy);
  float3 goldRim = mix(float3(0.72, 0.53, 0.17), float3(1.0, 0.92, 0.6), 0.3 + 0.7 * shine);
  col = mix(col, goldRim, 1.0 - smoothstep(2.0, 3.5, d));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
