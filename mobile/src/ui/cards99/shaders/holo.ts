// Brillo holográfico sobre la ilustración de la Carta 99, mezclado en «plus».
// Bandas finas en diagonal, mitad oro y mitad arcoíris, que corren con la inclinación y muy
// despacio con el tiempo; una franja ancha de luz las barre y una purpurina fina centellea al inclinar.
// La fuerza se multiplica por la luminancia de la imagen: brilla sobre la figura y casi nada
// sobre el negro. Devuelve color premultiplicado con alfa de 0,35 como máximo.
import { COMMON } from '../../prodigy/shaders/common';
import { CARD99_UNIFORMS } from './uniforms';

export const HOLO_SKSL = `${CARD99_UNIFORMS}
uniform half4 c2;
uniform shader image;
${COMMON}
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 dir = float2(0.55, 0.835);
  float ph = dot(uv, dir) + tilt.x * 0.9 - tilt.y * 0.7 + time * 0.03;

  // Bandas finas y una franja ancha que pasa al inclinar.
  float fine = pow(0.5 + 0.5 * sin(ph * TAU * 16.0), 5.0);
  float wide = fract(ph * 1.2) - 0.5;
  float sweep = exp(-wide * wide * 30.0);
  float3 rainbow = 0.5 + 0.5 * cos(TAU * (ph * 2.6 + float3(0.0, 0.33, 0.67)));
  float3 gold = mix(float3(1.0, 0.82, 0.42), float3(c2.rgb), 0.3);
  float3 tint = mix(gold, rainbow, 0.5 + 0.35 * sin(ph * TAU * 1.7));

  // Purpurina: puntos de 4 px que se encienden según la inclinación, como un foil impreso.
  float2 gc = floor(xy / 4.0);
  float gh = hash(gc);
  float2 gv = fract(xy / 4.0) - 0.5;
  float flare = pow(0.5 + 0.5 * sin(gh * 90.0 + tilt.x * 22.0 - tilt.y * 17.0 + time * 0.4), 12.0);
  float glitter = step(0.82, gh) * flare * exp(-dot(gv, gv) * 14.0) * 2.0;

  half4 im = image.eval(xy);
  float lum = dot(float3(im.rgb), float3(0.299, 0.587, 0.114));
  float strength = (fine * 0.45 + sweep * 0.7 + glitter * (0.4 + sweep)) * lum;
  float a = clamp(strength * 0.5, 0.0, 0.35);
  return half4(half3(tint * a), half(a));
}
`;
