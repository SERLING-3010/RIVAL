// Motivos de partículas del aura de las Cartas 99. Todo por celdas con hash y ruido de valor:
// ninguna capa de partículas usa fbm, salvo la niebla, que gasta la segunda fbm permitida.
// Cada función devuelve una intensidad; el aura la pinta en el color de luz (c2).
// Requiere CARD99_UNIFORMS y COMMON antes.

export const MOTIFS_SKSL = `
float seg(float2 p, float2 a, float2 b) {
  float2 ab = b - a;
  float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * t);
}

// Ventana de celda: apaga el halo cerca del borde para que no se corte en línea recta.
float win(float2 f) {
  float2 w = smoothstep(0.0, 0.22, f) * smoothstep(0.0, 0.22, 1.0 - f);
  return w.x * w.y;
}

// Brasas: suben ondulando, con estela corta, y parpadean.
float embers(float2 xy, float size, float speed, float seed) {
  float2 g = float2(xy.x + 6.0 * sin(xy.y * 0.035 + time * 1.1 + seed), xy.y + time * speed * size);
  float2 cell = floor(g / size);
  float h = hash(cell + seed);
  if (h < 0.68) { return 0.0; }
  float h2 = hash(cell * 1.9 + seed + 2.3);
  float2 f = fract(g / size);
  float2 v = (f - float2(0.3 + 0.4 * h2, 0.3 + 0.4 * fract(h * 7.0))) * size;
  v.y *= v.y > 0.0 ? 0.5 : 1.0;
  float d = length(v);
  float rad = 0.6 + 1.3 * h2;
  float flick = 0.25 + 0.75 * noise(float2(time * 8.0, h * 50.0));
  return (exp(-d * d / (rad * rad)) * (0.6 + 0.8 * h2) + 0.3 * exp(-d / (rad * 1.6)) * win(f)) * flick;
}

// Polvo dorado: flota en todas direcciones, titila y algunas motas destellan en cruz.
float dust(float2 xy, float size, float seed) {
  float2 g = xy + float2(14.0 * sin(time * 0.13 + seed), -time * 3.5);
  float2 cell = floor(g / size);
  float h = hash(cell + seed);
  if (h < 0.5) { return 0.0; }
  float h2 = hash(cell * 1.3 + seed + 5.7);
  float2 pos = float2(0.3 + 0.4 * h2, 0.3 + 0.4 * h);
  pos += 0.08 * float2(sin(time * 0.7 + h * 30.0), cos(time * 0.6 + h2 * 20.0));
  float2 f = fract(g / size);
  float2 v = (f - pos) * size;
  float d = length(v);
  float rad = 0.45 + 0.9 * h2 * h2;
  float tw = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(time * (1.5 + 2.0 * h) + h * 40.0), 3.0);
  float glint = pow(0.5 + 0.5 * sin(time * 2.3 + h2 * 60.0), 16.0) * step(0.78, h2);
  float star = exp(-abs(v.x) * 1.3) * exp(-abs(v.y) * 0.6) + exp(-abs(v.y) * 1.3) * exp(-abs(v.x) * 0.6);
  return exp(-d * d / (rad * rad)) * tw + (0.22 * exp(-d / (rad * 3.0)) * tw + star * glint * 0.9) * win(f);
}

// Chispas eléctricas: arcos quebrados de tres tramos que destellan un instante y cambian de forma.
float arcs(float2 xy, float size, float seed) {
  float2 g = xy + float2(0.0, time * 6.0);
  float2 cell = floor(g / size);
  float h = hash(cell + seed);
  if (h < 0.3) { return 0.0; }
  float t = time * (0.45 + 0.8 * h) + h * 13.0;
  float flash = 1.0 - fract(t) / 0.2;
  if (flash <= 0.0) { return 0.0; }
  float k = floor(t);
  float2 f = fract(g / size) * size;
  float2 c = (0.35 + 0.3 * float2(hash(cell + k * 1.7 + seed), hash(cell + k * 3.1 + seed + 1.0))) * size;
  float ang = hash(cell + k * 5.3 + seed) * TAU;
  float2 dir = float2(cos(ang), sin(ang)) * (4.5 + 4.0 * h);
  float2 nrm = float2(-dir.y, dir.x) * 0.55;
  float2 a = c - dir * 1.5;
  float2 b = c - dir * 0.5 + nrm * (hash(cell + k * 7.9 + seed) - 0.5);
  float2 e = c + dir * 0.5 + nrm * (hash(cell + k * 9.7 + seed) - 0.5);
  float2 z = c + dir * 1.5;
  float d = min(min(seg(f, a, b), seg(f, b, e)), seg(f, e, z));
  float buzz = 0.55 + 0.45 * step(0.4, fract(time * 31.0 + h * 9.0));
  float2 fc = f / size;
  float2 fp = f - c;
  float pop = exp(-dot(fp, fp) / 8.0) * flash * flash * flash;
  return flash * buzz * (exp(-d * d / 0.45) * 1.6 + 0.5 * exp(-d / 3.5) * win(fc)) + pop * win(fc);
}

// Burbujas: suben por columnas con vaivén; borde fino, cuerpo apenas lleno y un reflejo.
float bubbles(float2 xy, float size, float speed, float seed) {
  float column = floor(xy.x / size);
  float2 g = float2(xy.x, xy.y + time * speed * size * (0.7 + 0.6 * hash(float2(column, seed))));
  float2 cell = floor(g / size);
  float h = hash(cell + seed);
  if (h < 0.7) { return 0.0; }
  float h2 = hash(cell * 1.7 + seed + 3.1);
  float rad = (0.12 + 0.15 * h2) * size;
  float2 v = (fract(g / size) - float2(0.5 + 0.15 * sin(time * 1.6 + h * 30.0), 0.5)) * size;
  float d = length(v);
  float rim = exp(-(d - rad) * (d - rad) / 0.7);
  float body = (1.0 - smoothstep(rad * 0.2, rad, d)) * 0.1;
  float2 sp = v + float2(0.35, 0.4) * rad;
  float spec = exp(-dot(sp, sp) / (rad * rad * 0.05));
  return rim * 0.55 + body + spec * 0.9;
}

// Niebla: capas de bruma que se deslizan de lado, más densa abajo (la segunda fbm).
float mist(float2 xy) {
  float2 p = xy / resolution.y;
  float m = fbm(float2(p.x * 2.2 - time * 0.05, p.y * 4.5 + 0.3 * sin(time * 0.1)) - tilt * 0.25);
  float bands = 0.55 + 0.45 * sin(p.y * 9.0 + m * 4.0 + time * 0.15);
  float low = 0.3 + 0.7 * smoothstep(0.2, 1.0, xy.y / resolution.y);
  return smoothstep(0.34, 0.7, m) * bands * low * 0.75;
}

float motifLight(float2 xy) {
  float down = xy.y / resolution.y;
  if (motif < 0.5) {
    float s = embers(xy + tilt * 18.0, 17.0, 1.0, 3.0) + 0.6 * embers(xy + tilt * 9.0, 11.0, 0.7, 8.0);
    return s * (0.4 + 0.75 * down);
  }
  if (motif < 1.5) {
    return dust(xy + tilt * 20.0, 21.0, 1.0) + 0.6 * dust(xy + tilt * 9.0, 13.0, 6.0);
  }
  if (motif < 2.5) {
    return arcs(xy + tilt * 16.0, 48.0, 2.0) + 0.7 * arcs(xy + tilt * 8.0, 34.0, 7.0);
  }
  if (motif < 3.5) {
    return bubbles(xy + tilt * 18.0, 26.0, 1.1, 4.0) + 0.6 * bubbles(xy + tilt * 8.0, 15.0, 0.8, 9.0);
  }
  return mist(xy) + 0.45 * dust(xy + tilt * 12.0, 19.0, 5.0);
}
`;
