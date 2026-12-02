// Lado del karma para pintar la vitrina PRODIGY de la ficha. Solo consulta si la carta que se muestra es un
// prodigio (el resto de las fichas no paga la consulta); mientras carga o si falla, Héroe.

import { useEffect, useState } from 'react';

import type { KarmaSide } from '../domain/prodigyModels';
import { prodigyApi } from '../services/prodigyApi';

export function useShowcaseKarma(token: string, userId: number, needed: boolean): KarmaSide {
  const [side, setSide] = useState<KarmaSide>('HEROE');
  useEffect(() => {
    if (!needed) return undefined;
    let active = true;
    prodigyApi
      .forUser(token, userId)
      .then((page) => {
        if (active) setSide(page.karma.side);
      })
      .catch(() => undefined); // el color es cosmético: sin karma, la carta queda en Héroe
    return () => {
      active = false;
    };
  }, [token, userId, needed]);
  return side;
}
