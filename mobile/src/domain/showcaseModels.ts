// Qué cartas puede mostrar el jugador (Sprint 36): su básica actual, sus especiales, sus hazañas y sus eventos.

import type { Card99 } from './cards99Models.ts';
import { BASE_CODES, TIER_LABEL } from './cardTiers.ts';
import type { CardTier } from './cardTiers.ts';
import type { Showcase } from './eventModels.ts';
import { eventLook } from './eventModels.ts';
import { featName } from './featModels.ts';
import { LEGEND_LOOK } from './legendModels.ts';
import type { Legend } from './legendModels.ts';
import type { PlayerCard } from './managerModels.ts';
import type { KarmaSide, Prodigy } from './prodigyModels.ts';

export interface ShowcaseOption {
  kind: Showcase['kind'];
  ref: string;
  title: string;
  showcase: Showcase; // lo que se dibuja como vista previa
}

export function showcaseOptions(
  p: PlayerCard,
  legends: Legend[] = [],
  prodigies: Prodigy[] = [],
  karma: KarmaSide = 'HEROE', // color de las vistas previas de los prodigios
  cards99: Card99[] = [],
): ShowcaseOption[] {
  const tier = (code: CardTier): ShowcaseOption => ({
    kind: 'TIER',
    ref: code,
    title: TIER_LABEL[code],
    showcase: { kind: 'TIER', ref: code, event: null },
  });
  const specials = p.card.specials.filter((s) => s.earned_at).map((s) => tier(s.code));
  const basic = (BASE_CODES as readonly string[]).includes(p.card.tier) ? [tier(p.card.tier)] : [];
  const feats = p.card.feats
    .filter((f) => f.earned_at)
    .map((f): ShowcaseOption => ({
      kind: 'FEAT',
      ref: f.code,
      title: featName(f.code),
      showcase: { kind: 'FEAT', ref: f.code, event: null },
    }));
  const events = (p.events ?? []).map((e): ShowcaseOption => ({
    kind: 'EVENT',
    ref: String(e.id),
    title: `${eventLook(e.code).name} · ${e.label}`,
    showcase: { kind: 'EVENT', ref: String(e.id), event: e },
  }));
  // La lámina de leyenda se dibuja por ahora como la de nivel (la ilustración llega con la tarea 9).
  const legendCards = legends
    .filter((l) => l.earned_at)
    .map((l): ShowcaseOption => ({
      kind: 'LEGEND',
      ref: l.code,
      title: LEGEND_LOOK[l.code].title,
      showcase: { kind: 'LEGEND', ref: l.code, event: null },
    }));
  // El prodigio se dibuja con su carta Prodigio en el color del karma actual.
  const prodigyCards = prodigies
    .filter((d) => d.earned_at)
    .map((d): ShowcaseOption => ({
      kind: 'PRODIGY',
      ref: d.code,
      title: d.title,
      showcase: { kind: 'PRODIGY', ref: d.code, event: null, karma },
    }));
  const c99 = cards99
    .filter((c) => c.earned_at)
    .map((c): ShowcaseOption => ({
      kind: 'C99',
      ref: c.code,
      title: c.title,
      showcase: { kind: 'C99', ref: c.code, event: null },
    }));
  return [...basic, ...specials, ...feats, ...events, ...legendCards, ...prodigyCards, ...c99];
}

export const isShown = (o: ShowcaseOption, current: Showcase | null | undefined): boolean =>
  current?.kind === o.kind && current.ref === o.ref;
