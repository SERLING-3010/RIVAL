// Carta Prodigio definitiva (cualquier poder, Héroe o Villano) con los datos reales del jugador.
// - Sin onRevealed: la carta en reposo, viva o quieta (`still` o «reducir movimiento»).
// - Con onRevealed: se monta dentro del escenario de revelación, la secuencia arranca sola y,
//   al terminar, avisa (con «reducir movimiento» avisa enseguida).
import { useLayoutEffect } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { DEFAULT_WIDTH, resolveCard } from './cardData';
import type { ProdigyCardProps } from './cardData';
import { ProdigyFrame } from './ProdigyFrame';
import { RevealStage } from './RevealStage';
import { useReveal } from './useReveal';

export type { ProdigyCardProps };

function RestingCard(props: ProdigyCardProps) {
  const reveal = useReveal(true); // en su estado final: no corre ninguna animación
  return (
    <ProdigyFrame width={props.width ?? DEFAULT_WIDTH} card={resolveCard(props)} reveal={reveal} still={props.still} />
  );
}

function RevealingCard({ onRevealed, ...props }: ProdigyCardProps & { onRevealed: () => void }) {
  const reduceMotion = useReducedMotion() || props.still === true;
  const reveal = useReveal(reduceMotion, onRevealed);
  const { play } = reveal;
  // Antes de pintar (y useReveal ya nace oculto): la carta final nunca asoma antes de la revelación.
  useLayoutEffect(() => {
    play(); // una vez al montarse
  }, [play]);
  return <RevealStage {...props} reveal={reveal} />;
}

export function ProdigyCard(props: ProdigyCardProps) {
  const { onRevealed } = props;
  return onRevealed ? <RevealingCard {...props} onRevealed={onRevealed} /> : <RestingCard {...props} />;
}
