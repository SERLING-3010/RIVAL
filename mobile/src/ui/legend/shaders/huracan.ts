// Huracán: vórtice en coordenadas polares que gira (brazos de espiral con textura de fbm
// arrastrada por el giro), ojo en calma y partículas que dan vueltas más rápido.
import { shader } from './noise';

export const COLORS = ['#05161D', '#1B5E73', '#BDF2FF'] as const; // borde, centro, viento

export const SKSL = shader(`
half4 main(float2 xy) {
  float2 d = (xy - resolution * float2(0.5, 0.45)) / resolution.x;
  float r = length(d);
  float a = atan(d.y, d.x);

  // Brazos: 3 en espiral (log r), una vuelta cada 5 s.
  float arms = 0.5 + 0.5 * sin(3.0 * a + log(r + 0.02) * 5.0 + time * TAU / 5.0);
  // Textura arrastrada: gira más cuanto más cerca del ojo.
  float2 q = rotate(d, time * 1.2 + 0.6 / (r + 0.15));
  float n = fbm(q * 5.0);
  float wind = smoothstep(0.35, 0.95, arms * 0.6 + n * 0.7) * smoothstep(0.03, 0.12, r);

  // Partículas: un campo de puntos que da una vuelta cada 2,4 s.
  float2 pq = rotate(d, -time * TAU / 2.4) * 14.0;
  float2 id = floor(pq);
  float2 spot = float2(hash(id), hash(id + 5.3)) * 0.6 + 0.2;
  float dots = step(0.8, hash(id + 1.9)) * (1.0 - smoothstep(0.0, 0.14, length(fract(pq) - spot)));
  dots *= (1.0 - smoothstep(0.15, 0.6, r));

  float3 col = mix(float3(c1.rgb), float3(c0.rgb), smoothstep(0.0, 0.7, r));
  col = mix(col, float3(c2.rgb), wind * 0.7);
  col += dots * float3(c2.rgb);
  col *= 0.6 + 0.4 * smoothstep(0.0, 0.08, r);
  return half4(half3(col), 1.0);
}
`);
