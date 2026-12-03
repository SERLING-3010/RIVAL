// Fondos animados en la GPU de las cartas de hazaña (misma convención de uniformes que las de nivel).
// Las que no tienen sombreador (las del DT, por ahora) se dibujan con su lámina SVG.
import type { TierShader } from '../tier/tierShaders';
import * as arqueroGoleador from './shaders/arquero_goleador';
import * as cabezaOro from './shaders/cabeza_oro';
import * as campeonTotal from './shaders/campeon_total';
import * as candado from './shaders/candado';
import * as cazador from './shaders/cazador';
import * as cerebro from './shaders/cerebro';
import * as cerrojo from './shaders/cerrojo';
import * as decisivo from './shaders/decisivo';
import * as defensaGoleador from './shaders/defensa_goleador';
import * as defensaTemporada from './shaders/defensa_temporada';
import * as dobleteSerie from './shaders/doblete_serie';
import * as figura from './shaders/figura';
import * as ganadorSerial from './shaders/ganador_serial';
import * as goleadorCopa from './shaders/goleador_copa';
import * as guardianCopa from './shaders/guardian_copa';
import * as hierro from './shaders/hierro';
import * as inquebrantable from './shaders/inquebrantable';
import * as invicto from './shaders/invicto';
import * as maniatico from './shaders/maniatico';
import * as manosHierro from './shaders/manos_hierro';
import * as minimoJusto from './shaders/minimo_justo';
import * as muralla from './shaders/muralla';
import * as peak from './shaders/peak';
import * as piernaMaestra from './shaders/pierna_maestra';
import * as puntual from './shaders/puntual';
import * as rachaFuego from './shaders/racha_fuego';
import * as repertorio from './shaders/repertorio';
import * as tresDeTres from './shaders/tres_de_tres';
import * as ultimoHombre from './shaders/ultimo_hombre';
import * as vallaCentenaria from './shaders/valla_centenaria';

const pick = (m: { SKSL: string; COLORS: readonly string[] }): TierShader => ({ sksl: m.SKSL, colors: m.COLORS });

export const FEAT_SHADERS: Record<string, TierShader> = {
  MANIATICO: pick(maniatico),
  PEAK: pick(peak),
  RACHA_FUEGO: pick(rachaFuego),
  DOBLETE_SERIE: pick(dobleteSerie),
  CAZADOR: pick(cazador),
  TRES_DE_TRES: pick(tresDeTres),
  REPERTORIO: pick(repertorio),
  CABEZA_ORO: pick(cabezaOro),
  PIERNA_MAESTRA: pick(piernaMaestra),
  DECISIVO: pick(decisivo),
  CEREBRO: pick(cerebro),
  GOLEADOR_COPA: pick(goleadorCopa),
  MURALLA: pick(muralla),
  CERROJO: pick(cerrojo),
  INQUEBRANTABLE: pick(inquebrantable),
  CANDADO: pick(candado),
  MINIMO_JUSTO: pick(minimoJusto),
  ULTIMO_HOMBRE: pick(ultimoHombre),
  MANOS_HIERRO: pick(manosHierro),
  DEFENSA_GOLEADOR: pick(defensaGoleador),
  ARQUERO_GOLEADOR: pick(arqueroGoleador),
  VALLA_CENTENARIA: pick(vallaCentenaria),
  GUARDIAN_COPA: pick(guardianCopa),
  DEFENSA_TEMPORADA: pick(defensaTemporada),
  HIERRO: pick(hierro),
  INVICTO: pick(invicto),
  GANADOR_SERIAL: pick(ganadorSerial),
  PUNTUAL: pick(puntual),
  FIGURA: pick(figura),
  CAMPEON_TOTAL: pick(campeonTotal),
};
