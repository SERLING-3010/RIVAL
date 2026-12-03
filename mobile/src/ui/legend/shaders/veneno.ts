// Veneno: ácido neón cuyo nivel sube y baja (ciclo de 6 s) con onda senoidal + fbm en la superficie,
// burbujas que suben dentro del líquido y dos gotas que cuelgan del borde de arriba y caen.
import { shader } from './noise';

export const COLORS = ['#030605', '#1E8F47', '#B6FF3B'] as const; // vacío, ácido hondo, neón

export const SKSL = shader(`
// Gota que cuelga en x0 (se estira y cae) con período per y desfase k; devuelve su brillo.
float drip(float2 uv, float2 px, float x0, float per, float k) {
  float c = fract(time / per + k);
  float len = 0.03 + 0.06 * (0.5 + 0.5 * sin(c * TAU));
  float dx = abs(uv.x - x0) * px.x;
  float hang = (1.0 - smoothstep(0.0, 5.0 * (1.0 - uv.y / len) + 0.5, dx)) * step(uv.y, len);
  float fall = clamp((c - 0.55) / 0.45, 0.0, 1.0);
  float2 dropAt = float2(x0, len + fall * fall * 0.8) * px;
  float drop = (1.0 - smoothstep(2.5, 4.0, length(uv * px - dropAt))) * step(0.55, c);
  return hang + drop;
}

half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float aspect = resolution.x / resolution.y;
  float3 voidCol = float3(c0.rgb);
  float3 deep = float3(c1.rgb);
  float3 neon = float3(c2.rgb);

  // Superficie: nivel que oscila, onda senoidal y un poco de fbm que se desplaza.
  float level = 0.5 + 0.08 * sin(time * TAU / 6.0);
  float surface = level + 0.012 * sin(uv.x * 14.0 + time * 3.0)
    + 0.03 * (fbm(float2(uv.x * 4.0, time * 0.5)) - 0.5);
  float depth = uv.y - surface;
  float liquid = smoothstep(0.0, 0.004, depth);

  float3 col = mix(voidCol, deep * 0.25, uv.y * 0.6);
  float swirl = fbm(float2(uv.x * aspect, uv.y) * 4.0 + float2(time * 0.3, -time * 0.4));
  float3 acid = mix(neon, deep, clamp(depth * 2.2, 0.0, 1.0)) * (0.75 + 0.5 * swirl);
  col = mix(col, acid, liquid);
  col += neon * exp(-abs(depth) * resolution.y * 0.25) * 0.8;

  // Burbujas: anillos que suben, solo bajo la superficie.
  float2 q = float2(uv.x * 8.0 * aspect, uv.y * 8.0 + time * 1.3);
  float2 id = floor(q);
  float2 spot = float2(hash(id), hash(id + 2.4)) * 0.5 + 0.25;
  float ring = abs(length(fract(q) - spot) - 0.12);
  col += neon * (1.0 - smoothstep(0.0, 0.035, ring)) * step(0.7, hash(id + 8.1)) * liquid * 0.8;

  col += neon * (drip(uv, resolution, 0.3, 2.6, 0.0) + drip(uv, resolution, 0.72, 3.1, 0.4));
  return half4(half3(col), 1.0);
}
`);
