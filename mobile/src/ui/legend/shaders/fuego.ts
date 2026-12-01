// En Llamas: llamas de fbm que suben desde abajo, bordes que arden (pulso de 1,1 s) y brasas.
import { shader } from './noise';

export const COLORS = ['#3D0800', '#FF5A00', '#FFC21A'] as const; // fondo, llama, núcleo

export const SKSL = shader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float aspect = resolution.x / resolution.y;
  float2 p = float2(uv.x * aspect, uv.y) * 4.0;
  float3 bg = float3(c0.rgb);
  float3 flameCol = float3(c1.rgb);
  float3 core = float3(c2.rgb);

  // Llama: el patrón se desplaza hacia arriba y pesa más abajo.
  float n = fbm(p + float2(sin(time * 0.7) * 0.4, time * 1.6));
  float flame = clamp((n - 0.25) * 2.2 + uv.y * 1.15 - 0.6, 0.0, 1.0);

  // Bordes que arden con un contorno irregular.
  float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y) / aspect);
  float burn = 1.0 - smoothstep(0.0, 0.05 + 0.07 * n, edge);
  burn *= 0.7 + 0.3 * sin(time * TAU / 1.1);

  // Brasas: algunas celdas tienen una, que sube y titila.
  float2 q = float2(uv.x * 9.0 * aspect, uv.y * 9.0 + time * 1.4);
  float2 id = floor(q);
  float r = hash(id);
  float2 spot = float2(hash(id + 3.1), hash(id + 7.7)) * 0.6 + 0.2;
  float ember = step(0.86, r) * (1.0 - smoothstep(0.0, 0.12, length(fract(q) - spot)));
  ember *= 0.5 + 0.5 * sin(time * 6.0 + r * 40.0);

  float3 col = bg * (0.45 + 0.55 * uv.y);
  col = mix(col, flameCol, smoothstep(0.0, 0.55, flame));
  col = mix(col, core, smoothstep(0.55, 1.0, flame));
  col += burn * mix(flameCol, core, burn);
  col += ember * core;
  return half4(half3(col), 1.0);
}
`);
