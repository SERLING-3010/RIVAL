// Carta 99 pública: una carta de colección fija, dibujada en un solo lienzo de Skia.
// Sin animación, reloj ni sensor: el dueño la quiere quieta, como una lámina impresa.
import type { Position99 } from '../../domain/cards99Models';
import { BASE_W } from '../prodigy/palette';
import { Card99Canvas } from './Card99Canvas';

type Props = {
  code: string;
  title: string;
  position: Position99;
  media: number | null;
  width?: number; // por omisión 280; alto = width·400/280
};

export function Card99Card({ width = BASE_W, ...rest }: Props) {
  return <Card99Canvas width={width} {...rest} />;
}
