// Cartas de evento (Sprint 36): diseños del lienzo («Cartas de evento»), sin bono ni sellos en el frente.
// Cada edición guarda la foto de la ficha cuando se ganó (media, atributos y hechos).

import type { KarmaSide } from './prodigyModels.ts';
import type { TierBg } from './tierFx.ts';

export interface EventCard {
  id: number;
  code: string;
  label: string; // «Fecha 48», «Manita · Águilas vs Bravos»…
  city: string;
  media: number;
  attributes: { code: string; value: number }[];
  facts: { matches?: number; wins?: number; goals?: number; rating?: number | null };
  earned_at: string;
}

/** La carta que el jugador eligió mostrar; null = su mejor carta. */
export interface Showcase {
  kind: 'TIER' | 'FEAT' | 'EVENT' | 'LEGEND' | 'PRODIGY' | 'C99';
  ref: string;
  event: EventCard | null;
  karma?: KarmaSide | null; // solo PRODIGY: lado actual del dueño, el color de la carta (sin dato, Héroe)
}

export type EventFx =
  'beams' | 'mark' | 'laurel' | 'split' | 'bracket' | 'rec' | 'cracks' | 'arrow' | 'notch' | 'grain';

export interface EventLook {
  name: string;
  when: string; // cómo se gana
  bg: TierBg;
  accent: string; // color de la sigla, el divisor y los detalles
  ink: string; // texto
  fx: EventFx[];
  sweep: string | null; // color del brillo que recorre (cada 3,4 s)
  stars: string | null;
  silhouette: boolean;
  frame: boolean; // filo dorado (Once del Año)
}

const lin = (angle: number, ...stops: [string, number][]): TierBg => ({ kind: 'linear', angle, stops });
const look = (
  name: string,
  when: string,
  bg: TierBg,
  accent: string,
  more: Partial<EventLook> = {},
): EventLook => ({
  name,
  when,
  bg,
  accent,
  ink: '#EAF5EE',
  fx: [],
  sweep: null,
  stars: null,
  silhouette: true,
  frame: false,
  ...more,
});

// prettier-ignore
export const EVENT_LOOK: Record<string, EventLook> = {
  FIGURA_FECHA: look('Figura de la Fecha', 'Los 11 mejores de la semana en tu ciudad',
    lin(180, ['#0B2A3A', 0], ['#04121A', 0.75]), '#7AE0FF', { fx: ['beams'] }),
  JUGADOR_MES: look('Jugador del Mes', 'El mejor del mes en tu ciudad',
    lin(160, ['#FF8A65', 0], ['#C2410C', 0.55], ['#7C2D12', 1]), '#F6DE92', { fx: ['mark'], sweep: 'rgba(255,230,210,0.55)' }),
  ONCE_TEMPORADA: look('Once de la Temporada', 'Los 11 mejores de tu liga al cerrar',
    lin(180, ['#0E5A34', 0], ['#0B4E2D', 1]), '#F6DE92', { fx: ['laurel'] }),
  ONCE_ANIO: look('Once del Año', 'Los 11 mejores del año en tu ciudad',
    lin(160, ['#FFFFFF', 0], ['#ECE6D8', 0.55], ['#D9CFB8', 1]), '#B8862B',
    { ink: '#1A1206', stars: '#C99A35', sweep: 'rgba(255,255,255,0.9)', frame: true }),
  DUELO: look('Duelo', 'El mejor de tu equipo en el partido',
    lin(115, ['#C0182F', 0], ['#C0182F', 0.49], ['#FFFFFF', 0.49], ['#FFFFFF', 0.51], ['#1D4ED8', 0.51], ['#1D4ED8', 1]),
    '#FFFFFF', { fx: ['split'], silhouette: false }),
  CAMINO_COPA: look('Camino a la Copa', 'Jugar una copa', lin(180, ['#1C1C1C', 0], ['#0A0A0A', 1]), '#F6DE92',
    { fx: ['bracket'] }),
  MOMENTO: look('Momento', 'Manita, póker, chilena, olímpico o gol en la final',
    lin(180, ['#3A3A3A', 0], ['#1A1A1A', 1]), '#FF4D4D', { fx: ['rec'] }),
  ROMPE_RECORDS: look('Rompe Récords', 'Más goles en un partido que nadie en tu ciudad',
    { kind: 'radial', center: [0.7, 0.3], radius: [1.2, 0.9], stops: [['#4C1D95', 0], ['#1E0B3B', 0.7]] }, '#C4B5FD',
    { fx: ['cracks'] }),
  REVELACION: look('Revelación', 'Quien más subió su media en el mes',
    lin(180, ['#7C3AED', 0], ['#DB2777', 0.5], ['#F97316', 1]), '#FFF3C4', { fx: ['arrow'], silhouette: false }),
  DUPLA: look('Dupla', 'Dos compañeros con 10 goles o más en la liga',
    lin(160, ['#14B8A6', 0], ['#0F766E', 0.55], ['#134E4A', 1]), '#BEF264', { fx: ['notch'] }),
  LEYENDA: look('Leyenda del Barrio', '100 partidos o 3 títulos',
    lin(160, ['#E8D3A6', 0], ['#C8A96E', 0.5], ['#8B6A3A', 1]), '#5A3E1A', { ink: '#2A1A08', fx: ['laurel', 'grain'] }),
};

export const eventLook = (code: string): EventLook => EVENT_LOOK[code] ?? EVENT_LOOK.FIGURA_FECHA!;

/** Las tres primeras letras del mes, grabadas al fondo del Jugador del Mes («Noviembre 2026» → «NOV»). */
export const monthMark = (label: string): string => label.slice(0, 3).toUpperCase();

/** Los seis atributos de la foto, en el orden de la carta (dos columnas). */
export function eventStats(card: EventCard): { value: string; label: string }[] {
  const six = card.attributes.map((a) => ({ value: String(a.value), label: a.code }));
  return [0, 3, 1, 4, 2, 5]
    .map((i) => six[i])
    .filter((x): x is { value: string; label: string } => x !== undefined);
}
