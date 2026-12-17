import type { OperationProfile, TheatreMapDef } from '../../../sim/theatre';
import { THEATRE_MAPS } from './maps';
import { TRIDENTE_PROFILE } from './tridente';
import { MAR_VERDE_PROFILE } from './marVerde';
import { AGUIA_PROFILE } from './aguia';
import { NO_GORDIO_PROFILE } from './noGordio';
import { VIRIATO_PROFILE } from './viriato';
import { GRIFO_PROFILE } from './grifo';
import { MAROSCA_PROFILE } from './marosca';

export const THEATRE_PROFILES: Record<string, OperationProfile> = {
  op_tridente: TRIDENTE_PROFILE,
  op_mar_verde: MAR_VERDE_PROFILE,
  op_aguia: AGUIA_PROFILE,
  op_no_gordio: NO_GORDIO_PROFILE,
  op_norte: VIRIATO_PROFILE,
  op_grifo: GRIFO_PROFILE,
  op_marosca: MAROSCA_PROFILE,
};

export function theatreProfileFor(opId: string): OperationProfile | undefined {
  return THEATRE_PROFILES[opId];
}

export function theatreMapFor(id: string): TheatreMapDef | undefined {
  return THEATRE_MAPS[id];
}

export { THEATRE_MAPS };
