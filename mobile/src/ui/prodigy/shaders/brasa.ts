// Poder «Brasa»: magma.
// Fondo: costra de roca enfriada atravesada por venas de lava (fbm de dominio deformado, 3 fbm
// por píxel) que laten y fluyen; el aire tiembla por el calor (distorsión con ruido) y cada 3,2 s
// sale del núcleo una onda expansiva que empuja el espacio y enciende las venas a su paso.
// Partículas: chispas que estallan hacia afuera desde el núcleo (estelas cortas, gravedad leve)
// y brasas que suben ondulando y parpadean.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';

export const BRASA_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 lava = float3(c1.rgb);
  float3 hot = float3(c2.rgb);

  float2 cp = p - float2(0.0, -0.06);
  float r = length(cp);
  float cyc = fract(time / 3.2);
  float rd = r - cyc * 0.75;
  float ring = exp(-rd * rd * 900.0) * (1.0 - cyc);

  // Calor: el espacio tiembla y la onda lo empuja hacia afuera.
  float2 shim = float2(noise(p * 14.0 + float2(0.0, time * 3.0)), noise(p * 14.0 + float2(7.0, time * 2.6))) - 0.5;
  float2 q = p * 2.6 + shim * 0.035 + cp / (r + 0.001) * ring * 0.06;
  float2 w = float2(fbm(q + float2(0.0, time * 0.07)), fbm(q + float2(4.1, -time * 0.05)));
  float f = fbm(q * 1.5 + w * 2.4 + float2(time * 0.06, 0.0));

  // Venas: isolínea del campo; un pulso viaja a lo largo de ellas.
  float vein = exp(-abs(f - 0.5) * 26.0);
  float pulse = 0.6 + 0.4 * sin(time * 2.2 - w.x * 12.0 + r * 6.0);
  float heat = vein * pulse * (1.0 + ring * 2.5) + exp(-r * 5.0) * 0.7;

  float rock = 0.75 + 0.35 * noise(p * 42.0);
  float3 col = deep * (0.6 + 1.3 * w.y) * rock;
  col += lava * heat * 1.15 + hot * pow(clamp(heat, 0.0, 1.5), 3.0) * 0.55;
  col += hot * exp(-r * 14.0) * (1.0 + 0.25 * sin(time * 4.0));
  col += mix(lava, hot, 0.5) * ring * 0.8;
  return finish(col, deep, p);
}
`;

export const BRASA_FX = `${FX_UNIFORMS}
${COMMON}
float segment(float2 p, float2 a, float2 b) {
  float2 ab = b - a;
  float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * t);
}

// Chispas del estallido: 40 sectores alrededor del núcleo; se miran el propio y los dos vecinos.
float sparks(float2 cp) {
  float n = 40.0;
  float a = atan(cp.y, cp.x);
  float base = floor((a / TAU + 0.5) * n);
  float acc = 0.0;
  for (int k = -1; k <= 1; k++) {
    float sec = base + float(k);
    float h = hash(float2(sec, 11.0));
    float h2 = hash(float2(sec, 23.0));
    float life = fract(time * (0.45 + 0.5 * h) + h * 9.0);
    float ang = ((sec + 0.5) / n - 0.5) * TAU + (h2 - 0.5) * 0.1;
    float2 dir = float2(cos(ang), sin(ang));
    float reach = (1.0 - (1.0 - life) * (1.0 - life)) * (150.0 + 110.0 * h2);
    float2 head = dir * (8.0 + reach) + float2(0.0, 30.0 * life * life);
    float2 tail = head - dir * (5.0 + 14.0 * (1.0 - life));
    float d = segment(cp, tail, head);
    float on = step(0.35, h);
    acc += on * pow(1.0 - life, 1.5) * (exp(-d * d / 1.1) + 0.3 * exp(-d / 2.5));
  }
  return acc;
}

float embers(float2 xy, float size, float seed) {
  float2 g = float2(xy.x + 7.0 * sin(xy.y * 0.03 + time * 1.3), xy.y + time * 0.9 * size);
  float2 cell = floor(g / size);
  float2 f = fract(g / size);
  float h = hash(cell + seed);
  if (h < 0.6) { return 0.0; }
  float h2 = hash(cell * 1.9 + seed + 2.3);
  float2 pos = float2(0.3 + 0.4 * h2, 0.3 + 0.4 * h);
  float d = length((f - pos) * size);
  float rad = 0.8 + 1.6 * h2;
  float flick = 0.45 + 0.55 * noise(float2(time * 9.0, h * 50.0));
  return (exp(-d * d / (rad * rad)) + 0.3 * exp(-d / (rad * 2.0))) * flick;
}

half4 main(float2 xy) {
  float2 cp = xy - float2(0.5 * resolution.x, 0.44 * resolution.y) + tilt * 20.0;
  float s = sparks(cp);
  float e = embers(xy + tilt * 14.0, 18.0, 3.0) + embers(xy + tilt * 8.0, 11.0, 8.0) * 0.6;
  e *= 0.5 + 0.6 * (xy.y / resolution.y);
  float3 col = float3(c2.rgb) * s * 1.2 + float3(c1.rgb) * (s * 0.6 + e * 1.1);
  col += float3(c2.rgb) * smoothstep(0.7, 1.4, e) * 0.5;
  return half4(half3(clamp(col * ignite, 0.0, 1.0)), 1.0);
}
`;
