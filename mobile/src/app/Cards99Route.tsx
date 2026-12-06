// Ruta de las Cartas 99: la media de la ficha sirve para decir cuánto falta para abrirlas.

import { usePlayerCard } from '../controllers/useManager';
import { useCards99 } from '../controllers/useCards99';
import { faceFromPlayer } from '../domain/cardModels';
import { Cards99Screen } from '../ui/screens/Cards99Screen';
import type { MatchCtx } from './MatchFlow';

export function Cards99Route({ token, navigator, userId, user }: MatchCtx & { userId: number }) {
  const card = usePlayerCard(token, userId);
  const media = card.state.kind === 'success' ? faceFromPlayer(card.state.data).media : null;
  return (
    <Cards99Screen
      controller={useCards99(token, userId)}
      media={media}
      own={userId === user.id}
      onBack={navigator.goBack}
      onPreview={() => navigator.push({ name: 'cards99Preview' })}
    />
  );
}
