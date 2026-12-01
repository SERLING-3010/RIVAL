// Ruta de las láminas de leyenda: las del jugador y su carta, para dibujarlas con su media y su nombre.

import { useLegends } from '../controllers/useLegends';
import { usePlayerCard } from '../controllers/useManager';
import type { CardFaceData } from '../domain/cardModels';
import { faceFromPlayer } from '../domain/cardModels';
import { LegendsScreen } from '../ui/screens/LegendsScreen';
import type { MatchCtx } from './MatchFlow';

const PLACEHOLDER: CardFaceData = { media: 0, position: '—', crest: '—', tier: 'BRONCE', name: '', stats: [] };

export function LegendsRoute({ token, navigator, userId }: MatchCtx & { userId: number }) {
  const card = usePlayerCard(token, userId);
  const face = card.state.kind === 'success' ? faceFromPlayer(card.state.data) : PLACEHOLDER;
  return (
    <LegendsScreen
      controller={useLegends(token, userId)}
      face={face}
      onBack={navigator.goBack}
      onPrototype={() => navigator.push({ name: 'prodigyDemo' })}
    />
  );
}
