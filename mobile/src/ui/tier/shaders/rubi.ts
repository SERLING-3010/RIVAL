// Rubí: el degradado rojo de la lámina tallado como una gema. Facetas (celdas de Voronoi) que se
// encienden cuando una luz que gira (8 s) les pega de frente, fuego rojo que se mueve por dentro, una
// trama grabada de hexágonos pequeños que capta la luz, la franja de luz cada 3,2 s y destellos en
// estrella sobre algunas facetas.
import { shader } from '../../legend/shaders/noise';

export const COLORS = ['#6E0B1B', '#C0182F', '#FF6B7A'] as const; // fondo, rubí, luz

export const SKSL = shader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float aspect = resolution.x / resolution.y;

  // Degradado radial del lienzo: luz arriba a la izquierda, rubí, fondo oscuro.
  float r = length((uv - float2(0.3, 0.2)) / float2(1.2, 0.9));
  float3 col = r < 0.45 ? mix(float3(c2.rgb), float3(c1.rgb), r / 0.45)
                        : mix(float3(c1.rgb), float3(c0.rgb), clamp((r - 0.45) / 0.55, 0.0, 1.0));

  // Facetas: celda de Voronoi más cercana.
  float2 p = float2(uv.x * aspect, uv.y) * 4.2;
  float2 ip = floor(p);
  float d1 = 9.0;
  float2 cell = float2(0.0);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      float2 g = ip + float2(float(i), float(j));
      float2 o = g + float2(hash(g), hash(g + 5.3)) * 0.8 + 0.1;
      float d = length(p - o);
      if (d < d1) { d1 = d; cell = g; }
    }
  }
  float h = hash(cell + 17.0);
  float2 normal = float2(cos(h * TAU), sin(h * TAU));
  float2 light = float2(cos(time * TAU / 8.0), sin(time * TAU / 8.0));
  float face = pow(max(dot(normal, light), 0.0), 5.0);
  col *= 0.78 + 0.22 * hash(cell + 2.0);
  col += float3(c2.rgb) * face * 0.55;

  // Fuego rojo que se mueve por dentro.
  float fire = fbm(p * 0.8 + float2(time * 0.15, -time * 0.22));
  col += float3(c1.rgb) * smoothstep(0.5, 0.85, fire) * 0.35;

  // Trama de hexágonos grabada, del tamaño de la antigua cuadrícula; cada hexágono capta la luz.
  float2 hp = xy / 12.0;
  float2 hs = float2(1.0, 1.7320508);
  float4 hc = floor(float4(hp, hp - float2(0.5, 1.0)) / hs.xyxy) + 0.5;
  float4 hh = float4(hp - hc.xy * hs, hp - (hc.zw + 0.5) * hs);
  bool first = dot(hh.xy, hh.xy) < dot(hh.zw, hh.zw);
  float2 hl = first ? hh.xy : hh.zw;
  float2 hid = first ? hc.xy : hc.zw + 0.5;
  float2 ha = abs(hl);
  float hexEdge = 0.5 - max(dot(ha, hs * 0.5), ha.x);
  float hexLine = 1.0 - smoothstep(0.0, 0.06, hexEdge);
  float hh2 = hash(hid + 31.0);
  float catchLight = pow(max(dot(float2(cos(hh2 * TAU), sin(hh2 * TAU)), light), 0.0), 8.0);
  col += float3(1.0, 0.85, 0.88) * hexLine * (0.07 + 0.3 * face + 0.25 * catchLight);
  col += float3(c2.rgb) * catchLight * 0.08;

  // Franja de luz que cruza cada 3,2 s.
  float k = fract(time / 3.2) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0, 0.75, 0.8) * exp(-band * band * 90.0) * 0.55;

  // Destellos en estrella: en algunas facetas, en su centro, cuando la luz les pega.
  float2 q = (p - (cell + float2(hash(cell), hash(cell + 5.3)) * 0.8 + 0.1)) * 9.0;
  float star = step(0.72, hash(cell + 9.0)) * face;
  float cross = exp(-abs(q.x) * 4.0) * exp(-abs(q.y) * 0.5) + exp(-abs(q.y) * 4.0) * exp(-abs(q.x) * 0.5);
  col += float3(1.0) * cross * star * 0.9;

  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
