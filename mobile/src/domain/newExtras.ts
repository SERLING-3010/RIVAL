// Cartas nuevas de las familias que llegaron después (Sprint 36): hazañas, eventos y hazañas del DT; también
// los Prodigios (regla AC), que dicen el karma con que se ganaron.
// Como las especiales (newCards.ts), se recuerda en el teléfono cuáles ya se revelaron.

import { coachFeatName, COACH_FEATS } from './coachFeatModels.ts';
import type { EventCard, Showcase } from './eventModels.ts';
import { eventLook } from './eventModels.ts';
import type { FeatCard } from './featModels.ts';
import { featName } from './featModels.ts';
import { featLook } from './featLooks.ts';
import type { EarnedProdigy, KarmaSide } from './prodigyModels.ts';

export interface NewItem {
  id: string; // FEAT.PEAK, EVENT.12, DT.DT_MURO
  kind: 'FEAT' | 'EVENT' | 'COACH' | 'PRODIGY';
  code: string;
  event: EventCard | null;
  title: string; // lo que dice «¡NUEVA CARTA: …!»
  color: string; // rayos y borde del sobre
  rarity: string; // texto bajo la carta
  karma?: KarmaSide; // solo PRODIGY: el color con que se dibuja (el karma actual)
}

const SIDE_WORD: Record<KarmaSide, string> = { HEROE: 'HÉROE', VILLANO: 'VILLANO' };
const SIDE_COLOR: Record<KarmaSide, string> = { HEROE: '#5FD8FF', VILLANO: '#FF5A4E' };

const latest = <T extends { earned_at: string | null }>(xs: T[]) =>
  xs.filter((x) => x.earned_at).sort((a, b) => (b.earned_at ?? '').localeCompare(a.earned_at ?? ''));

/** Prodigios ganados: se dibujan en el karma actual (sin dato, el lado con que se ganó; si no, Héroe). */
function prodigyItems(prodigies: EarnedProdigy[], karma: KarmaSide | null): NewItem[] {
  return latest(prodigies).map((p): NewItem => {
    const side = karma ?? p.earned_side ?? 'HEROE';
    return {
      id: `PRODIGY.${p.code}`,
      kind: 'PRODIGY',
      code: p.code,
      event: null,
      title: p.title,
      color: SIDE_COLOR[side],
      rarity: p.earned_side ? `CARTA PRODIGIO · GANADA COMO ${SIDE_WORD[p.earned_side]}` : 'CARTA PRODIGIO',
      karma: side,
    };
  });
}

/** Las del jugador: primero sus Prodigios, luego sus cartas de evento (la más reciente) y después sus hazañas. */
export function playerItems(
  feats: FeatCard[],
  events: EventCard[],
  prodigies: EarnedProdigy[] = [],
  karma: KarmaSide | null = null,
): NewItem[] {
  const ev = latest(events).map((e): NewItem => ({
    id: `EVENT.${e.id}`,
    kind: 'EVENT',
    code: e.code,
    event: e,
    title: eventLook(e.code).name,
    color: eventLook(e.code).accent,
    rarity: `CARTA DE EVENTO · ${e.label.toUpperCase()}`,
  }));
  const ft = latest(feats.filter((f) => !f.code.startsWith('DT_'))).map((f): NewItem => {
    const look = featLook(f.code);
    return {
      id: `FEAT.${f.code}`,
      kind: 'FEAT',
      code: f.code,
      event: null,
      title: featName(f.code),
      color: look.family === 'LUZ' ? (look.colors[0] ?? '#2BD46B') : look.tab,
      rarity: `CARTA DE HAZAÑA · +${f.bonus}`,
    };
  });
  return [...prodigyItems(prodigies, karma), ...ev, ...ft];
}

/** Las hazañas del DT. */
export function coachItems(feats: FeatCard[]): NewItem[] {
  return latest(feats.filter((f) => COACH_FEATS[f.code])).map((f): NewItem => ({
    id: `DT.${f.code}`,
    kind: 'COACH',
    code: f.code,
    event: null,
    title: coachFeatName(f.code),
    color: COACH_FEATS[f.code]?.chalk ?? '#F6DE92',
    rarity: `HAZAÑA DE DT · +${f.bonus}`,
  }));
}

/** La primera que no se ha revelado; las demás nuevas quedan vistas a la vez. */
export const nextToReveal = (items: NewItem[], seen: string[]): NewItem | null =>
  items.find((i) => !seen.includes(i.id)) ?? null;

export const markAllSeen = (items: NewItem[], seen: string[]): string[] => [
  ...new Set([...seen, ...items.map((i) => i.id)]),
];

export const itemsSignature = (items: NewItem[]): string => items.map((i) => i.id).join(',');

/** Clave del almacenamiento seguro para estas familias (solo letras, números y puntos). */
export function extraKey(owner: 'player' | 'coach', ownerId: number, viewerId: number): string {
  return `rival.seen.${owner}x.${viewerId}.${ownerId}`;
}

/** Lo que se dibuja al revelar una carta del jugador: su Prodigio, su carta de evento o su carta de hazaña. */
export function revealShowcase(item: NewItem): Showcase {
  if (item.kind === 'PRODIGY') return { kind: 'PRODIGY', ref: item.code, event: null, karma: item.karma ?? 'HEROE' };
  return item.event
    ? { kind: 'EVENT', ref: String(item.event.id), event: item.event }
    : { kind: 'FEAT', ref: item.code, event: null };
}
