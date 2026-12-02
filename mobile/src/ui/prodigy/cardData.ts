// Props públicas de la carta Prodigio y cómo se convierten en lo que dibuja la capa de datos.
import type { CardFaceData } from '../../domain/cardModels';
import type { KarmaSide, PowerKey } from '../../domain/prodigyModels';
import type { KarmaLook } from './palette';
import { POWERS } from './powers';
import type { PowerDef } from './powers';

export type ProdigyCardProps = {
  power: PowerKey;
  karma: KarmaSide; // lado vigente del jugador: el color sigue al karma actual
  media: number;
  position: string;
  name: string;
  stats: string[]; // una entrada por atributo, p. ej. «VEL 97»
  width?: number; // ancho en puntos; el alto sale de la proporción 280×400
  still?: boolean; // fotograma fijo (listas): sin reloj ni sensor
  onRevealed?: () => void; // si llega, la carta se revela al montarse y avisa al terminar
};

/** Textos de la capa de datos, ya formateados. */
export type CardText = { media: string; position: string; name: string; stats: string[] };

export const DEFAULT_WIDTH = 280;

const PER_LINE = 3;
const MAX_LINES = 2;

/** Agrupa los atributos de a tres por línea («VEL 97 · REG 93 · TIR 91»), como mucho dos líneas. */
export const statLines = (stats: readonly string[]): string[] => {
  const lines: string[] = [];
  for (let i = 0; i < stats.length && lines.length < MAX_LINES; i += PER_LINE) {
    lines.push(stats.slice(i, i + PER_LINE).join(' · '));
  }
  return lines;
};

export type Resolved = { power: PowerDef; look: KarmaLook; text: CardText; label: string };

/** Poder, aspecto del karma, textos y etiqueta accesible a partir de las props. */
export const resolveCard = (p: ProdigyCardProps): Resolved => {
  const power = POWERS[p.power];
  const look = power.looks[p.karma];
  const text = {
    media: String(p.media),
    position: p.position.toUpperCase(),
    name: p.name.toUpperCase(),
    stats: statLines(p.stats),
  };
  const label = `Carta Prodigio ${power.name}, ${look.word}: ${p.name}, media ${p.media}, ${p.position}`;
  return { power, look, text, label };
};

/** Los datos de la carta del jugador (frente de su ficha) en el formato de la carta Prodigio. */
export const faceProps = (face: CardFaceData): Pick<ProdigyCardProps, 'media' | 'position' | 'name' | 'stats'> => ({
  media: face.media,
  position: face.position,
  name: face.name,
  stats: face.stats.map((s) => `${s.label} ${s.value}`),
});
