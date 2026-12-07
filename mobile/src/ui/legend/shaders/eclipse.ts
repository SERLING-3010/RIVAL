// Eclipse «de visitante»: un eclipse total en ciclo de 9 s. La luna llega despacio, tapa el sol y el
// cielo se apaga hasta mostrar estrellas; en la totalidad la corona lanza serpentinas largas y en el
// borde laten protuberancias rojas. Al salir, un destello de «anillo de diamante» con rayos en cruz.
import { shader } from './noise';

export const COLORS = ['#0A0A18', '#FFC24A', '#FFE7A0'] as const; // cielo, sol, corona

export const SKSL = shader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float R = resolution.x * 0.2;
  float2 sc = resolution * float2(0.5, 0.38);

  // Recorrido de la luna: lento cerca del centro (desfasado para que el cuadro quieto sea la totalidad).
  float s = fract((time + 1.5) / 9.0) * 2.0 - 1.0;
  float travel = sign(s) * pow(abs(s), 1.7);
  float2 mc = sc + float2(travel * R * 2.4, travel * R * 0.3);
  float sep = length(mc - sc) / R;
  float total = 1.0 - smoothstep(0.03, 0.22, sep);
  float dark = smoothstep(0.35, 1.0, 1.0 - clamp(sep / 2.0, 0.0, 1.0));

  // Cielo que se apaga y estrellas que aparecen.
  float3 col = mix(float3(c0.rgb) * 1.5 + float3(c1.rgb) * 0.22 * (1.0 - uv.y), float3(c0.rgb) * 0.3, dark);
  float2 g = xy * 0.11;
  float2 gi = floor(g);
  float r = hash(gi);
  float2 sp = float2(hash(gi + 1.3), hash(gi + 7.1)) * 0.8 + 0.1;
  float star = step(0.93, r) * (1.0 - smoothstep(0.0, 0.08, length(fract(g) - sp)));
  col += float3(0.9, 0.92, 1.0) * star * dark * (0.6 + 0.4 * sin(time * 4.0 + r * 50.0));

  // Sol: resplandor y disco.
  float2 d = xy - sc;
  float ds = length(d);
  col += float3(c1.rgb) * exp(-max(ds - R, 0.0) / (R * 0.5)) * 0.6 * (1.0 - 0.9 * total);
  float disc = 1.0 - smoothstep(R - 1.5, R, ds);
  col = mix(col, mix(float3(1.0, 0.97, 0.86), float3(c1.rgb), ds / R), disc);

  // Corona: serpentinas largas según la dirección (continuas en todo el giro) y protuberancias.
  float2 dir = d / max(ds, 1.0);
  float n = fbm(rotate(dir, time * 0.04) * 2.6 + 4.0);
  float reach = R * (0.3 + 1.6 * n * n);
  float outside = smoothstep(R * 0.98, R * 1.04, ds);
  col += float3(c2.rgb) * exp(-max(ds - R, 0.0) / reach) * outside * 1.3 * total;
  float prom = exp(-abs(ds - R * 1.03) / (R * 0.03)) * smoothstep(0.55, 0.75, fbm(dir * 6.0 + time * 0.35));
  col += float3(1.0, 0.32, 0.25) * prom * total * 1.5;

  // Luna.
  float moon = 1.0 - smoothstep(R * 1.01 - 1.5, R * 1.01, length(xy - mc));
  col = mix(col, float3(c0.rgb) * 0.25 + 0.02, moon);

  // Anillo de diamante: al salir de la totalidad, en el borde del sol que queda al descubierto.
  float flash = smoothstep(0.1, 0.25, sep) * (1.0 - smoothstep(0.25, 0.55, sep)) * step(0.0, s);
  float2 bead = sc + normalize(sc - mc + float2(0.0001, 0.0)) * R;
  float2 q = xy - bead;
  float db = length(q);
  float glare = exp(-db / (R * 0.12)) + 0.35 * exp(-db / (R * 0.6));
  float spikes = exp(-abs(q.x) / 1.8) * exp(-abs(q.y) / (R * 0.9)) + exp(-abs(q.y) / 1.8) * exp(-abs(q.x) / (R * 0.9));
  col += float3(1.0, 0.98, 0.9) * (glare + spikes * 0.7) * flash * 1.6;

  float2 v = uv - 0.5;
  col *= 1.0 - dot(v, v) * 0.6;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
