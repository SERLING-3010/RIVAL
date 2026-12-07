// Ruta de las cartas Prodigio: las del jugador y su carta, para dibujarlas con su media y su nombre.

import { usePlayerCard } from '../controllers/useManager';
import { useProdigies } from '../controllers/useProdigies';
import type { CardFaceData } from '../domain/cardModels';
import { faceFromPlayer } from '../domain/cardModels';
import { ProdigiesScreen } from '../ui/screens/ProdigiesScreen';
import type { MatchCtx } from './MatchFlow';

const PLACEHOLDER: CardFaceData = { media: 0, position: '—', crest: '—', tier: 'BRONCE', name: '', stats: [] };

export function ProdigiesRoute({ token, navigator, userId, user }: MatchCtx & { userId: number }) {
  const card = usePlayerCard(token, userId);
  const face = card.state.kind === 'success' ? faceFromPlayer(card.state.data) : PLACEHOLDER;
  return (
    <ProdigiesScreen
      controller={useProdigies(token, userId)}
      face={face}
      own={userId === user.id}
      onBack={navigator.goBack}
    />
  );
}
