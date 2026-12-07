// El frente de la carta que el jugador eligió mostrar (Sprint 36), en el tamaño de la carta grande
// (270 × 392): su básica o una especial, una de hazaña o una de evento. Sin elección, su mejor carta.

import { StyleSheet, View } from 'react-native';

import type { CardFaceData } from '../../domain/cardModels';
import type { CardTier } from '../../domain/cardTiers';
import { TIERS } from '../../domain/cardTiers';
import type { Showcase } from '../../domain/eventModels';
import { LEGEND_LOOK } from '../../domain/legendModels';
import type { LegendCode } from '../../domain/legendModels';
import { PRODIGY_POWER } from '../../domain/prodigyModels';
import type { ProdigyCode } from '../../domain/prodigyModels';
import { Card99Card } from '../cards99/Card99Card';
import { lookFor } from '../cards99/look';
import { LegendShowcase } from '../legend/LegendShowcase';
import { faceProps } from '../prodigy/cardData';
import { ProdigyCard } from '../prodigy/ProdigyCard';
import { CardFront } from './CardFront';
import { EVENT_H, EVENT_W, EventCardFace } from './EventCardFace';
import { FEAT_H, FEAT_W, FeatCardFace } from './FeatCardFace';
import { CARD_H, CARD_W } from './ScaledCard';

/** Dibuja `children` (de `w` × `h`) a lo ancho de la carta grande, centrado. */
function Fit({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  const scale = CARD_W / w;
  return (
    <View style={styles.box}>
      <View
        style={[
          styles.inner,
          { width: w, height: h, left: (CARD_W - w) / 2, top: (CARD_H - h) / 2, transform: [{ scale }] },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export function ShowcaseFront({
  face,
  showcase,
  still = false,
}: {
  face: CardFaceData;
  showcase: Showcase | null | undefined;
  still?: boolean; // vistas previas y plantilla: la lámina de leyenda o el prodigio sin animar
}) {
  if (showcase?.kind === 'EVENT' && showcase.event) {
    return (
      <Fit w={EVENT_W} h={EVENT_H}>
        <EventCardFace
          card={showcase.event}
          player={face.name}
          position={face.position}
          gpu={still ? 'still' : 'live'}
        />
      </Fit>
    );
  }
  if (showcase?.kind === 'FEAT') {
    return (
      <Fit w={FEAT_W} h={FEAT_H}>
        <FeatCardFace
          code={showcase.ref}
          player={face.name}
          media={face.media}
          position={face.position}
          stats={face.stats}
          gpu={still ? 'still' : 'live'}
        />
      </Fit>
    );
  }
  if (showcase?.kind === 'LEGEND' && showcase.ref in LEGEND_LOOK) {
    return (
      <Fit w={280} h={400}>
        <LegendShowcase code={showcase.ref as LegendCode} face={face} still={still} />
      </Fit>
    );
  }
  if (showcase?.kind === 'PRODIGY' && showcase.ref in PRODIGY_POWER) {
    return (
      <Fit w={280} h={400}>
        <ProdigyCard
          power={PRODIGY_POWER[showcase.ref as ProdigyCode]}
          karma={showcase.karma ?? 'HEROE'}
          {...faceProps(face)}
          still={still}
        />
      </Fit>
    );
  }
  const look = showcase?.kind === 'C99' ? lookFor(showcase.ref) : null;
  if (look) {
    return (
      <Fit w={280} h={400}>
        <Card99Card code={showcase?.ref ?? ''} title={look.title} position={look.position} media={face.media} />
      </Fit>
    );
  }
  const gpu = still ? 'still' : 'live';
  if (showcase?.kind === 'TIER' && showcase.ref in TIERS) {
    return <CardFront face={{ ...face, tier: showcase.ref as CardTier }} gpu={gpu} />;
  }
  return <CardFront face={face} gpu={gpu} />;
}

const styles = StyleSheet.create({
  box: { width: CARD_W, height: CARD_H },
  inner: { position: 'absolute' },
});
