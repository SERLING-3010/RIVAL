import type { Showcase } from '../domain/eventModels';
import { request } from './httpClient';

export const showcaseApi = {
  // Sprint 36: elegir la carta que se muestra; sin tipo, vuelve a su mejor carta.
  choose: (token: string, kind: Showcase['kind'] | null, ref: string | null) =>
    request<Showcase | null>('POST', '/api/v1/me/showcase', { token, body: { kind, ref } }),
};
