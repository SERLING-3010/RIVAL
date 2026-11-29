// Composición del Sprint 33: carta del DT y calificar al DT.

import { useCoachCard, useCoachRating } from '../controllers/useCoach';
import { CoachCardScreen } from '../ui/screens/CoachCardScreen';
import { RateCoachScreen } from '../ui/screens/RateCoachScreen';
import type { MatchCtx } from './MatchFlow';

export function CoachCardRoute({ token, navigator, userId }: MatchCtx & { userId: number }) {
  return <CoachCardScreen controller={useCoachCard(token, userId)} onBack={navigator.goBack} />;
}

export function RateCoachRoute({ token, navigator, contractId }: MatchCtx & { contractId: number }) {
  return <RateCoachScreen controller={useCoachRating(token, contractId)} onBack={navigator.goBack} />;
}
