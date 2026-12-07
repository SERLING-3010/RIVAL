// Carta nueva por revelar de las familias del Sprint 36 (hazañas, eventos y hazañas del DT): compara lo
// ganado con lo ya mostrado en este teléfono, como useNewCard con las especiales.

import { useCallback, useEffect, useRef, useState } from 'react';

import type { NewItem } from '../domain/newExtras';
import { itemsSignature, markAllSeen, nextToReveal } from '../domain/newExtras';
import { readSeen, saveSeen } from '../services/seenCardsStore';

export interface NewExtraController {
  reveal: NewItem | null;
  handleDone: () => void;
}

/** key null = no aplica (la ficha de otra persona). */
export function useNewExtra(key: string | null, items: NewItem[] | null): NewExtraController {
  const [reveal, setReveal] = useState<NewItem | null>(null);
  const seen = useRef<string[]>([]);
  const current = useRef<NewItem[]>([]);
  current.current = items ?? [];
  const signature = itemsSignature(items ?? []);
  useEffect(() => {
    if (key === null || signature === '') return undefined;
    let alive = true;
    void readSeen(key).then((stored) => {
      if (!alive) return;
      seen.current = stored;
      setReveal(nextToReveal(current.current, stored));
    });
    return () => {
      alive = false;
    };
  }, [key, signature]);
  const handleDone = useCallback(() => {
    setReveal(null);
    if (key === null) return;
    seen.current = markAllSeen(current.current, seen.current);
    void saveSeen(key, seen.current);
  }, [key]);
  return { reveal, handleDone };
}
