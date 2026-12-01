// Tormenta Eléctrica: nubes que derivan, tres rayos que tiemblan (ruido 1D por umbral)
// con un destello cada 3,2 s y una chispa que recorre el marco cada 2,2 s.
import { shader } from './noise';

export const COLORS = ['#07031A', '#5B26C9', '#FFF27A'] as const; // noche, nube, rayo

export const SKSL = shader(`
// Punto del marco (rectángulo de tamaño size) a una fracción s de su perímetro.
float2 framePoint(float s, float2 size) {
  float per = 2.0 * (size.x + size.y);
  float d = s * per;
  if (d < size.x) { return float2(d, 0.0); }
  if (d < size.x + size.y) { return float2(size.x, d - size.x); }
  if (d < 2.0 * size.x + size.y) { return float2(2.0 * size.x + size.y - d, size.y); }
  return float2(0.0, per - d);
}

half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float aspect = resolution.x / resolution.y;
  float3 night = float3(c0.rgb);
  float3 cloud = float3(c1.rgb);
  float3 bolt = float3(c2.rgb);

  float clouds = fbm(float2(uv.x * aspect, uv.y) * 2.5 + float2(sin(time * TAU / 7.0) * 0.4, 0.0));
  float3 col = mix(night, cloud, clamp(uv.y * 0.6 + clouds * 0.7 - 0.2, 0.0, 1.0));

  // Destello: picos al 88 % y al 92 % de cada ciclo de 3,2 s.
  float c = fract(time / 3.2);
  float flash = smoothstep(0.86, 0.88, c) * (1.0 - smoothstep(0.88, 0.90, c))
    + smoothstep(0.90, 0.92, c) * (1.0 - smoothstep(0.92, 0.95, c));

  // Rayos: la x de cada uno sigue un ruido 1D en y que cambia a saltos (12 por segundo).
  float jitter = floor(time * 12.0);
  float light = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float x0 = 0.22 + fi * 0.28;
    float wob = noise(float2(uv.y * 5.0, fi * 13.0 + jitter * 0.37)) - 0.5;
    wob += (noise(float2(uv.y * 22.0, fi * 7.0 + jitter)) - 0.5) * 0.3;
    float d = abs(uv.x - x0 - wob * 0.22) * resolution.x;
    float reachY = 0.55 + 0.35 * hash(float2(fi, jitter));
    light += ((1.0 - smoothstep(0.0, 2.2, d)) + exp(-d * 0.12) * 0.35) * step(uv.y, reachY);
  }
  col += bolt * light * (0.3 + 0.7 * flash);
  col = mix(col, float3(1.0), flash * 0.3);

  // Chispa que corre por el marco.
  float inset = 6.0;
  float2 spark = framePoint(fract(time / 2.2), resolution - 2.0 * inset) + inset;
  float ds = length(xy - spark);
  col += bolt * (exp(-ds * 0.25) * 1.2 + exp(-ds * 0.05) * 0.25);
  return half4(half3(col), 1.0);
}
`);
