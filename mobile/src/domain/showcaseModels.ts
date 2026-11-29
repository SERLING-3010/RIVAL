// Qué cartas puede mostrar el jugador (Sprint 36): su básica actual, sus especiales, sus hazañas y sus eventos.

import { BASE_CODES, TIER_LABEL } from './cardTiers.ts';
import type { CardTier } from './cardTiers.ts';
import type { Showcase } from './eventModels.ts';
import { eventLook } from './eventModels.ts';
import { featName } from './featModels.ts';
import type { PlayerCard } from './managerModels.ts';

export interface ShowcaseOption {
  kind: Showcase['kind'];
  ref: string;
  title: string;
  showcase: Showcase; // lo que se dibuja como vista previa
}

export function showcaseOptions(p: PlayerCard): ShowcaseOption[] {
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
  return [...basic, ...specials, ...feats, ...events];
}

export const isShown = (o: ShowcaseOption, current: Showcase | null | undefined): boolean =>
  current?.kind === o.kind && current.ref === o.ref;
