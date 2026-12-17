import type { OperationProfile, TheatreMapDef } from '../../../sim/theatre';
import { THEATRE_MAPS } from './maps';
import { TRIDENTE_PROFILE } from './tridente';
import { MAR_VERDE_PROFILE } from './marVerde';
import { AGUIA_PROFILE } from './aguia';
import { NO_GORDIO_PROFILE } from './noGordio';
import { VIRIATO_PROFILE } from './viriato';
import { GRIFO_PROFILE } from './grifo';
import { MAROSCA_PROFILE } from './marosca';
import { SANZALAS_PROFILE } from './sanzalas';
import { COMANDOS_PROFILE } from './comandos';
import { FRONTEIRA_PROFILE } from './fronteira';
import { ALDEAMENTOS_PROFILE } from './aldeamentos';
import { GUINE_PATRULHAS_PROFILE } from './guinePatrulhas';
import { AFRICANIZACAO_PROFILE } from './africanizacao';
import { TETE_PROFILE } from './tete';

export const THEATRE_PROFILES: Record<string, OperationProfile> = {
  op_tridente: TRIDENTE_PROFILE,
  op_mar_verde: MAR_VERDE_PROFILE,
  op_aguia: AGUIA_PROFILE,
  op_no_gordio: NO_GORDIO_PROFILE,
  op_norte: VIRIATO_PROFILE,
  op_grifo: GRIFO_PROFILE,
  op_marosca: MAROSCA_PROFILE,
  op_sanzalas: SANZALAS_PROFILE,
  op_comandos: COMANDOS_PROFILE,
  op_fronteira: FRONTEIRA_PROFILE,
  op_aldeamentos: ALDEAMENTOS_PROFILE,
  op_guine_patrulhas: GUINE_PATRULHAS_PROFILE,
  op_africanizacao: AFRICANIZACAO_PROFILE,
  op_tete: TETE_PROFILE,
};

export function theatreProfileFor(opId: string): OperationProfile | undefined {
  return THEATRE_PROFILES[opId];
}

export function theatreMapFor(id: string): TheatreMapDef | undefined {
  return THEATRE_MAPS[id];
}

export { THEATRE_MAPS };
