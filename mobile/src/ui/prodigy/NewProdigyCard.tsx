// Prodigio recién ganado dentro de «¡Nueva carta!» (regla AC): su secuencia de revelación arranca al abrir
// el sobre y se dibuja en el color del karma actual. Mientras está montado es la única carta animada.
import type { CardFaceData } from '../../domain/cardModels';
import type { KarmaSide, ProdigyCode } from '../../domain/prodigyModels';
import { PRODIGY_POWER } from '../../domain/prodigyModels';
import { faceProps } from './cardData';
import { ProdigyCard } from './ProdigyCard';

const noop = () => undefined; // la secuencia termina sola; el sobre se cierra con «¡Vamos!»

export function NewProdigyCard({ code, karma, face }: { code: string; karma: KarmaSide; face: CardFaceData }) {
  if (!(code in PRODIGY_POWER)) return null;
  const power = PRODIGY_POWER[code as ProdigyCode];
  return <ProdigyCard power={power} karma={karma} {...faceProps(face)} width={210} onRevealed={noop} />;
}
