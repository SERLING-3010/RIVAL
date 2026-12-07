// Movimiento de la carta, todo en valores compartidos (hilo de UI, sin estado de React por fotograma):
// - time: segundos para los sombreadores (reloj de Skia, solo en la carta viva);
// - tiltX/tiltY: inclinación relativa del teléfono en rad (±0,5), suavizada. Se mide contra una
//   «postura de reposo» que se adapta despacio, así la carta reacciona a cómo la mueves y no a
//   cómo la sostienes. Sin datos del sensor (simulador) hay un vaivén lento automático;
// - glint: avance del barrido de brillo (0→1; más de 1 = en reposo). Salta al inclinar rápido
//   o cada 4,5 s.
// La carta quieta no llama a useClock ni a useAnimatedSensor: nada se registra por fotograma.
import { useClock } from '@shopify/react-native-skia';
import {
  SensorType,
  useAnimatedSensor,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

type Value = Readonly<SharedValue<number>>;

export type CardMotion = { time: Value; tiltX: Value; tiltY: Value; glint: Value };

const LIMIT = 0.5; // rad
const REST_FOLLOW = 0.008; // cuánto se acerca la postura de reposo por fotograma
const SMOOTH = 8; // 1/s: suavizado exponencial de la inclinación
const GLINT_SECONDS = 0.8;
const GLINT_EVERY = 4.5;
const FAST = 1.4; // rad/s: inclinar más rápido que esto dispara el brillo
const STILL_TIME = 2.5;

const clamp = (v: number, lo: number, hi: number): number => {
  'worklet';
  return Math.min(hi, Math.max(lo, v));
};

/** Carta quieta («reducir movimiento»): tiempo fijo, sin inclinación ni brillo. */
export function useStillMotion(): CardMotion {
  return {
    time: useSharedValue(STILL_TIME),
    tiltX: useSharedValue(0),
    tiltY: useSharedValue(0),
    glint: useSharedValue(2),
  };
}

/** Carta viva: gravedad del sensor → inclinación relativa, reloj y disparo del brillo. */
export function useLiveMotion(): CardMotion {
  const gravity = useAnimatedSensor(SensorType.GRAVITY, { interval: 'auto' });
  const clock = useClock();
  const time = useDerivedValue(() => clock.value / 1000);
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);
  const glint = useSharedValue(0);
  const rest = useSharedValue({ x: 0, y: 0, seeded: false });
  const lastGlint = useSharedValue(0);

  useFrameCallback((frame) => {
    'worklet';
    const dt = clamp((frame.timeSincePreviousFrame ?? 16) / 1000, 0.001, 0.05);
    const t = frame.timeSinceFirstFrame / 1000;
    const g = gravity.sensor.value;
    const n = Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z);
    let tx: number;
    let ty: number;
    if (n < 0.01) {
      // Sin sensor: vaivén lento para ver el efecto igual.
      tx = Math.sin(t * 0.7) * 0.28;
      ty = Math.cos(t * 0.53) * 0.18;
    } else {
      // Lateral: componente x de la gravedad. Adelante/atrás: ángulo en el plano y-z
      // (|y| evita el salto de ±π si el signo del eje cambia entre plataformas).
      const roll = Math.asin(clamp(g.x / n, -1, 1));
      const pitch = Math.atan2(g.z, Math.abs(g.y) + 0.001);
      const r = rest.value;
      const bx = r.seeded ? r.x + (roll - r.x) * REST_FOLLOW : roll;
      const by = r.seeded ? r.y + (pitch - r.y) * REST_FOLLOW : pitch;
      rest.value = { x: bx, y: by, seeded: true };
      tx = clamp(roll - bx, -LIMIT, LIMIT);
      ty = clamp(pitch - by, -LIMIT, LIMIT);
    }
    const k = 1 - Math.exp(-dt * SMOOTH);
    const nx = tiltX.value + (tx - tiltX.value) * k;
    const ny = tiltY.value + (ty - tiltY.value) * k;
    const speed = Math.hypot(nx - tiltX.value, ny - tiltY.value) / dt;
    tiltX.value = nx;
    tiltY.value = ny;
    glint.value = glint.value + dt / GLINT_SECONDS;
    if (glint.value >= 1.2 && (speed > FAST || t - lastGlint.value > GLINT_EVERY)) {
      glint.value = 0;
      lastGlint.value = t;
    }
  });

  return { time, tiltX, tiltY, glint };
}
