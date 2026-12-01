// Poder «Escarcha»: ventisca y cristal de hielo.
// Fondo: neblina de ventisca que corre en diagonal (fbm 1), escarcha que trepa desde los bordes
// como en un vidrio helado (fbm 2) y, en el centro, un copo de seis brazos con ramas a 60° que
// crece, refracta la luz (facetas que cambian con la inclinación, arcoíris), destella en las
// puntas y se quiebra para volver a nacer cada 8 s.
// Partículas: nieve empujada por el viento en diagonal, con ráfagas, en tres profundidades;
// algunos copos titilan.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';

export const ESCARCHA_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
float crisp(float d, float w) {
  return (1.0 - smoothstep(w, w + 0.003, d)) + exp(-d * 70.0) * 0.45;
}

half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 ice = float3(c1.rgb);
  float3 core = float3(c2.rgb);

  float haze = fbm(p * 3.0 - float2(0.55, 0.35) * time * 0.6);
  float3 col = deep * (0.8 + 0.9 * haze) + ice * 0.1 * smoothstep(0.45, 0.85, haze);

  // Escarcha en el vidrio: avanza y retrocede desde el borde, con helechos de ruido estriado.
  float edge = max(abs(p.x) / 0.35, abs(p.y) / 0.5);
  float fr = fbm(p * 9.0 + 3.7);
  float dend = 1.0 - abs(2.0 * noise(p * 26.0 + fr * 2.0) - 1.0);
  float creep = 0.74 + 0.08 * sin(time * 0.35);
  float front = edge + (fr - 0.5) * 0.45 - creep;
  float frost = smoothstep(-0.12, 0.08, front);
  col += mix(ice, core, 0.4) * frost * (0.18 + 0.5 * dend * dend * dend);
  col += ice * exp(-abs(front) * 40.0) * 0.35;

  // Copo central: plegado en sectores de 60°; q.x va a lo largo del brazo, q.y es la distancia.
  float2 cp = p - float2(0.0, -0.06);
  float r = length(cp);
  float cyc = fract(time / 8.0);
  float R = 0.04 + 0.19 * smoothstep(0.0, 0.55, cyc);
  float alive = 1.0 - smoothstep(0.88, 1.0, cyc);
  float sec = TAU / 6.0;
  float a = atan(cp.y, cp.x) + time * 0.05 + sec * 0.5;
  float within = mod(a, sec) - sec * 0.5;
  float sector = floor(a / sec);
  float fa = abs(within);
  float2 q = r * float2(cos(fa), sin(fa));

  float taper = 1.0 - 0.6 * clamp(q.x / R, 0.0, 1.0);
  float armD = q.y + max(q.x - R, 0.0);
  float armL = crisp(armD, 0.0055 * taper);

  // Ramas laterales a 60° cada 0,035, más cortas hacia la punta.
  float s = 0.035;
  float xs = clamp(s * floor((q.x - q.y * 0.57735) / s + 0.5), s, R * 0.85);
  float along = dot(q - float2(xs, 0.0), float2(0.5, 0.866));
  float blen = (R - xs) * 0.45;
  float bd = abs((q.x - xs) * 0.866 - q.y * 0.5) + max(-along, 0.0) + max(along - blen, 0.0);
  float branchL = crisp(bd, 0.004 * taper);

  // Placa hexagonal interior con dos contornos.
  float hexd = q.x * 0.866 + q.y * 0.5;
  float pr = R * 0.3;
  float plate = 1.0 - smoothstep(pr - 0.004, pr, hexd);
  float plateL = crisp(abs(hexd - pr), 0.002) + crisp(abs(hexd - pr * 0.55), 0.0015) * 0.7;

  // Facetas: cada mitad de brazo recibe luz distinta y cambia al inclinar.
  float side = within > 0.0 ? 1.0 : -1.0;
  float facet = 0.55 + 0.45 * sin(sector * 1.7 + side * 1.2 + tilt.x * 5.0 - tilt.y * 3.0 + time * 0.3);
  float hue = fa * 3.0 + r * 9.0 + tilt.x * 1.5 - time * 0.1;
  float3 rainbow = 0.5 + 0.5 * cos(TAU * (hue + float3(0.0, 0.33, 0.67)));

  float body = (armL + branchL) * alive;
  col += ice * body * 0.8 + core * body * facet * 0.9;
  col += (rainbow * 0.35 + ice * 0.2) * plate * alive + core * plateL * alive * facet;
  col += rainbow * exp(-min(armD, bd) * 90.0) * 0.25 * alive;

  // Destellos: en las puntas, una estrella central y un fogonazo al nacer.
  float tw = pow(0.5 + 0.5 * sin(time * 4.0 + sector * 2.1), 8.0);
  float tip = exp(-length(q - float2(R, 0.0)) * 55.0) * tw * alive;
  float star = exp(-abs(cp.x) * 90.0) * exp(-abs(cp.y) * 9.0) + exp(-abs(cp.y) * 90.0) * exp(-abs(cp.x) * 9.0);
  float born = exp(-cyc * 22.0);
  col += core * (tip * 1.4 + star * (0.35 + 0.3 * sin(time * 2.6)) + born * exp(-r * 6.0) * 1.2);
  col += ice * exp(-r * 5.0) * 0.45 + core * exp(-r * 16.0) * 0.6;
  return finish(col, deep, p);
}
`;

export const ESCARCHA_FX = `${FX_UNIFORMS}
${COMMON}
float flakes(float2 xy, float size, float speed, float seed) {
  float2 dir = float2(0.42, 0.91);
  float travel = time * speed + 0.6 * sin(time * 0.7 + seed);
  float2 g = xy - dir * travel * size;
  float column = floor(g.x / size);
  g.y -= time * speed * 0.4 * hash(float2(column, seed)) * size;
  float2 cell = floor(g / size);
  float2 f = fract(g / size);
  float h = hash(cell + seed);
  if (h < 0.5) { return 0.0; }
  float h2 = hash(cell * 1.3 + seed + 5.7);
  float2 pos = float2(0.25 + 0.5 * h2, 0.25 + 0.5 * h);
  pos += 0.13 * float2(sin(time * 1.7 + h * 30.0), cos(time * 1.3 + h2 * 20.0));
  float d = length((f - pos) * size);
  float rad = (0.35 + 1.1 * h2 * h2) * size / 10.0;
  float tw = pow(0.5 + 0.5 * sin(time * 6.0 + h * 40.0), 12.0) * step(0.85, h2);
  return exp(-d * d / (rad * rad)) + tw * exp(-d * 0.7) * 0.6;
}

half4 main(float2 xy) {
  float a = flakes(xy + tilt * 26.0, 24.0, 2.2, 1.0);
  float b = flakes(xy + tilt * 14.0, 13.0, 1.6, 4.0) * 0.8;
  float c = flakes(xy + tilt * 6.0, 7.0, 1.1, 9.0) * 0.55;
  float s = (a + b + c) * ignite;
  float3 col = mix(float3(c1.rgb), float3(c2.rgb), 0.65) * s;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
