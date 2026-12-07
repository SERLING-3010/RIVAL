// Frente de una carta de evento (Sprint 36), 240 × 340 como en el lienzo: fondo del evento, sus detalles,
// el tipo de carta arriba, la media de la foto, el nombre y los seis atributos de ese momento.

import { StyleSheet, Text, View } from 'react-native';

import type { EventCard } from '../../domain/eventModels';
import { eventLook, eventStats, monthMark } from '../../domain/eventModels';
import { EVENT_SHADERS } from '../event/eventShaders';
import { TierCanvas } from '../tier/TierCanvas';
import { EVENT_H, EVENT_SHAPE, EVENT_W, EventDetails } from './EventFx';
import { EventStars } from './EventMoving';
import { ShapeBand } from './ShapeFx';
import { TierBgLayer } from './TierBg';

const PERCENT_SHAPE = '14,0 86,0 100,8 100,88 50,100 0,88 0,8';

interface Props {
  card: EventCard;
  player: string; // nombre de la carta (nombre completo o apodo)
  position: string; // DEL, MED…
  gpu?: 'live' | 'still' | 'svg'; // fondo en la GPU (quieto salvo la carta grande); `svg`: la lámina SVG
}

export function EventCardFace({ card, player, position, gpu = 'still' }: Props) {
  const look = eventLook(card.code);
  const shader = gpu === 'svg' ? undefined : EVENT_SHADERS[card.code];
  const ink = { color: look.ink };
  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`Carta de evento ${look.name}: ${card.label}. ${player}, media ${card.media}`}
    >
      {shader ? (
        <TierCanvas shader={shader} still={gpu === 'still'} />
      ) : (
        <TierBgLayer shape={PERCENT_SHAPE} bg={look.bg} frame={look.frame ? 'gold' : 'plain'} frameWidth={1.2} />
      )}
      <EventDetails
        fx={look.fx}
        accent={look.accent}
        mark={look.fx.includes('mark') ? monthMark(card.label) : null}
        textOnly={shader !== undefined}
      />
      {look.sweep && !shader ? (
        <ShapeBand shape={PERCENT_SHAPE} mode="sweep" colors={[look.sweep]} seconds={3.4} />
      ) : null}
      {look.stars && !shader ? <EventStars color={look.stars} /> : null}
      {look.silhouette ? (
        <View style={styles.photo}>
          <View
            style={[
              styles.head,
              { backgroundColor: look.ink === '#EAF5EE' ? 'rgba(255,255,255,0.22)' : 'rgba(26,18,6,0.18)' },
            ]}
          />
          <View
            style={[
              styles.body,
              { backgroundColor: look.ink === '#EAF5EE' ? 'rgba(255,255,255,0.22)' : 'rgba(26,18,6,0.18)' },
            ]}
          />
        </View>
      ) : null}
      <Text style={[styles.kind, { color: look.accent }]}>{look.name.toUpperCase()}</Text>
      <View style={styles.left}>
        <Text style={[styles.media, ink]}>{card.media}</Text>
        <Text style={[styles.pos, ink]}>{position}</Text>
      </View>
      <Text style={[styles.name, ink]} numberOfLines={1} adjustsFontSizeToFit>
        {player.toUpperCase()}
      </Text>
      <View style={[styles.rule, { backgroundColor: look.accent }]} />
      <View style={styles.stats}>
        {eventStats(card).map((s) => (
          <View key={s.label} style={styles.stat}>
            <Text style={[styles.value, ink]}>{s.value}</Text>
            <Text style={[styles.label, ink]}>{s.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export { EVENT_H, EVENT_SHAPE, EVENT_W };

const styles = StyleSheet.create({
  card: { width: EVENT_W, height: EVENT_H },
  photo: {
    position: 'absolute',
    right: 26,
    top: 44,
    width: 100,
    height: 108,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  head: { width: 52, height: 52, borderRadius: 26 },
  body: { marginTop: 4, width: 96, height: 48, borderTopLeftRadius: 48, borderTopRightRadius: 48 },
  kind: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 12,
    textAlign: 'center',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  left: { position: 'absolute', left: 22, top: 34, alignItems: 'center' },
  media: { fontSize: 50, fontWeight: '900', lineHeight: 52 },
  pos: { fontSize: 18, fontWeight: '800' },
  name: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 166,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '900',
  },
  rule: { position: 'absolute', left: 20, right: 20, top: 200, height: 1, opacity: 0.7 },
  stats: { position: 'absolute', left: 20, right: 20, top: 208, flexDirection: 'row', flexWrap: 'wrap' },
  stat: {
    width: '50%',
    height: 26,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    gap: 6,
  },
  value: { width: 30, fontSize: 19, fontWeight: '900', textAlign: 'right' },
  label: { width: 32, fontSize: 11, fontWeight: '600', textAlign: 'left' },
});
