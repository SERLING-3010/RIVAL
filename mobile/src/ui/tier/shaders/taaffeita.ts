// Taaffeíta: flor de cristal lila. Un caleidoscopio de seis pétalos que gira despacio, tornasol suave
// y un resplandor que respira cada 3 s.
import { tierShader } from './common';

export const COLORS = ['#4A2A68', '#B58AC6', '#E3C6F2'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float g = clamp(dot(uv - 0.5, float2(0.5, 0.87)) + 0.5, 0.0, 1.0);
  float3 col = g < 0.35 ? mix(float3(c2.rgb), float3(c1.rgb), g / 0.35) : mix(float3(c1.rgb), float3(c0.rgb), clamp((g - 0.35) / 0.65, 0.0, 1.0));
  float2 d = (xy - resolution * float2(0.5, 0.45)) / resolution.x;
  float seg = TAU / 6.0;
  float a = abs(mod(atan(d.y, d.x) + time * 0.12, seg) - seg * 0.5);
  float2 kk = float2(cos(a), sin(a)) * length(d);
  float petal = fbm(kk * 6.0 + float2(0.0, time * 0.1));
  float lines = 1.0 - smoothstep(0.0, 0.04, abs(fract(petal * 4.0) - 0.5));
  col += float3(1.0, 0.92, 1.0) * lines * 0.12 * (1.0 - smoothstep(0.1, 0.6, length(d)));
  float3 holo = 0.5 + 0.5 * cos(TAU * (petal + time * 0.06 + float3(0.0, 0.33, 0.67)));
  col = mix(col, holo, 0.12);
  float breath = 0.5 + 0.5 * sin(time * TAU / 3.0);
  col += float3(0.9, 0.78, 1.0) * exp(-length(d) * 4.0) * breath * 0.4;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
