// Titán «la muralla», como en el lienzo pero sin grietas: piedra (degradado diagonal con veta y grano),
// borde de piedra con un hilo de oro que late cada 1,6 s y tres pedazos de piedra que se desprenden y
// caen girando (ciclo de 5 s). Medidas en la base 280×400 del lienzo.
import { shader } from './noise';

export const COLORS = ['#2B2B2E', '#8A857C', '#FFD36A'] as const; // sombra, piedra, oro

export const SKSL = shader(`
float seg(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// Distancia al contorno de la carta (la silueta con las curvas aproximadas por rectas).
float rim(float2 p) {
  float d = seg(p, float2(40.0, 10.0), float2(240.0, 10.0));
  d = min(d, seg(p, float2(240.0, 10.0), float2(270.0, 40.0)));
  d = min(d, seg(p, float2(270.0, 40.0), float2(270.0, 300.0)));
  d = min(d, seg(p, float2(270.0, 300.0), float2(240.0, 345.0)));
  d = min(d, seg(p, float2(240.0, 345.0), float2(140.0, 392.0)));
  d = min(d, seg(p, float2(140.0, 392.0), float2(40.0, 345.0)));
  d = min(d, seg(p, float2(40.0, 345.0), float2(10.0, 300.0)));
  d = min(d, seg(p, float2(10.0, 300.0), float2(10.0, 40.0)));
  return min(d, seg(p, float2(10.0, 40.0), float2(40.0, 10.0)));
}

// Un pedazo de piedra: aparece al 40 % del ciclo y cae 140 px girando 140°.
float chip(float2 p, float2 at, float dx, float delay, float size) {
  float k = fract((time - delay) / 5.0);
  float t = clamp((k - 0.4) / 0.6, 0.0, 1.0);
  float shown = step(0.4, k) * (1.0 - smoothstep(0.75, 1.0, t)) * smoothstep(0.0, 0.08, t);
  float2 c = at + float2(dx * t, 140.0 * t * t);
  float2 q = rotate(p - c, -2.44 * t);
  float2 b = abs(q) - float2(size, size * 0.7);
  float inside = 1.0 - smoothstep(-0.5, 0.8, max(b.x, b.y));
  return inside * shown;
}

half4 main(float2 xy) {
  float2 p = xy / resolution * float2(280.0, 400.0);
  float2 uv = p / float2(280.0, 400.0);

  // Piedra: degradado diagonal, veta de fbm y grano fino.
  float diag = (uv.x + uv.y) * 0.5;
  float3 mid = mix(float3(c0.rgb), float3(c1.rgb), 0.5);
  float3 col = diag < 0.5 ? mix(float3(c0.rgb), mid, diag * 2.0) : mix(mid, float3(c1.rgb), diag * 2.0 - 1.0);
  float vein = fbm(p * 0.03);
  col *= 0.8 + 0.4 * vein;
  col += (noise(p * 0.6) - 0.5) * 0.12;

  // Pedazos de piedra que caen.
  float pieces = max(chip(p, float2(67.0, 113.0), 10.0, 0.0, 7.0),
                 max(chip(p, float2(211.0, 154.0), -14.0, 0.6, 6.0), chip(p, float2(88.0, 234.0), 6.0, 1.1, 5.0)));
  col = mix(col, mid * 1.05, pieces);

  // Borde de piedra y el hilo de oro que late.
  float d = rim(p);
  float pulse = 0.45 + 0.55 * (0.5 + 0.5 * sin(time * TAU / 1.6));
  col = mix(col, float3(0.725, 0.698, 0.647), 1.0 - smoothstep(3.0, 4.5, d));
  float thread = exp(-abs(d - 1.2) / 0.8);
  float glow = exp(-max(d - 1.2, 0.0) / 7.0) * 0.35;
  col += float3(c2.rgb) * (thread + glow) * pulse;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
