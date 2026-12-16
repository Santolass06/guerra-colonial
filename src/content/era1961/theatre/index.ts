import type { OperationProfile, TheatreMapDef } from '../../../sim/theatre';
import { THEATRE_MAPS } from './maps';
import { TRIDENTE_PROFILE } from './tridente';
import { MAR_VERDE_PROFILE } from './marVerde';

export const THEATRE_PROFILES: Record<string, OperationProfile> = {
  op_tridente: TRIDENTE_PROFILE,
  op_mar_verde: MAR_VERDE_PROFILE,
};

export function theatreProfileFor(opId: string): OperationProfile | undefined {
  return THEATRE_PROFILES[opId];
}

export function theatreMapFor(id: string): TheatreMapDef | undefined {
  return THEATRE_MAPS[id];
}

export { THEATRE_MAPS };
