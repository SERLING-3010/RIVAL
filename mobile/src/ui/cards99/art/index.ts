// Generado por scripts/cards99Art.mjs desde docs/design/cartas99. No editar.
import type { Card99Art } from '../artTypes.ts';
import { AJEDRECISTA } from './ajedrecista.ts';
import { ALIEN } from './alien.ts';
import { ANDROIDE } from './androide.ts';
import { ANGEL } from './angel.ts';
import { ARQUITECTO } from './arquitecto.ts';
import { CABRA } from './cabra.ts';
import { CANON } from './canon.ts';
import { COLIBRI } from './colibri.ts';
import { COLOSO } from './coloso.ts';
import { FARAON } from './faraon.ts';
import { FRANCOTIRADOR } from './francotirador.ts';
import { GIGANTE } from './gigante.ts';
import { GLADIADOR } from './gladiador.ts';
import { LEON } from './leon.ts';
import { LOBO } from './lobo.ts';
import { MAGO } from './mago.ts';
import { METRONOMO } from './metronomo.ts';
import { PULPO } from './pulpo.ts';
import { RINOCERONTE } from './rinoceronte.ts';
import { TORTUGA } from './tortuga.ts';

export const CARD99_ART: Record<string, Card99Art> = {
  C99_AJEDRECISTA: AJEDRECISTA,
  C99_ALIEN: ALIEN,
  C99_ANDROIDE: ANDROIDE,
  C99_ANGEL: ANGEL,
  C99_ARQUITECTO: ARQUITECTO,
  C99_CABRA: CABRA,
  C99_CANON: CANON,
  C99_COLIBRI: COLIBRI,
  C99_COLOSO: COLOSO,
  C99_FARAON: FARAON,
  C99_FRANCOTIRADOR: FRANCOTIRADOR,
  C99_GIGANTE: GIGANTE,
  C99_GLADIADOR: GLADIADOR,
  C99_LEON: LEON,
  C99_LOBO: LOBO,
  C99_MAGO: MAGO,
  C99_METRONOMO: METRONOMO,
  C99_PULPO: PULPO,
  C99_RINOCERONTE: RINOCERONTE,
  C99_TORTUGA: TORTUGA,
};

export const hasArt = (code: string): boolean => Object.prototype.hasOwnProperty.call(CARD99_ART, code);
