// Bajo Cero: escarcha que crece desde las esquinas en ciclos de 6 s, grietas por umbral de fbm,
// un destello que cruza la carta y un temblor breve al final de cada ciclo.
import { shader } from './noise';

export const COLORS = ['#062033', '#1A8FC2', '#E6FAFF'] as const; // fondo, hielo, escarcha

export const SKSL = shader(`
half4 main(float2 xy) {
  float cycle = fract(time / 6.0);
  // Temblor del 86 % al 98 % del ciclo (la pantalla también sacude el contenedor).
  float shiver = smoothstep(0.86, 0.88, cycle) * (1.0 - smoothstep(0.96, 0.98, cycle));
  xy.x += shiver * sin(time * 90.0) * 1.5;

  float2 uv = xy / resolution;
  float aspect = resolution.x / resolution.y;
  float2 p = float2(uv.x * aspect, uv.y);
  float n = fbm(p * 5.0);

  // Distancia a la esquina más cercana, con borde dentado por el ruido.
  float2 a = abs(uv - 0.5) * float2(aspect, 1.0);
  float corner = length(float2(0.5 * aspect, 0.5) - a);
  float grow = smoothstep(0.0, 0.7, cycle);
  float fade = smoothstep(0.0, 0.15, cycle) * (1.0 - smoothstep(0.85, 1.0, cycle));
  float reach = grow * 0.95;
  float frost = (1.0 - smoothstep(reach - 0.25, reach, corner + (n - 0.5) * 0.35)) * fade;

  // Grietas: valles finos del fbm, solo donde ya hay escarcha.
  float crack = (1.0 - smoothstep(0.0, 0.025, abs(fbm(p * 2.6 + 7.0) - 0.5))) * frost;

  // Destello diagonal entre el 60 % y el 90 % del ciclo.
  float g = smoothstep(0.6, 0.9, cycle);
  float band = uv.x + uv.y * 0.33 - mix(-0.4, 1.7, g);
  float glint = (1.0 - smoothstep(0.0, 0.09, abs(band))) * step(0.6, cycle) * (1.0 - step(0.92, cycle));

  float3 col = mix(float3(c0.rgb), float3(c1.rgb), clamp(uv.y * 0.9 + n * 0.2, 0.0, 1.0));
  col = mix(col, float3(c2.rgb), frost * 0.75);
  col += crack * float3(c2.rgb) * 0.9;
  col += glint * 0.45;
  return half4(half3(col), 1.0);
}
`);
