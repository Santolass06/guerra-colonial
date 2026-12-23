import type { EnTheatreProfile } from './types';
import tridente from './tridente';
import marVerde from './marVerde';
import aguia from './aguia';
import noGordio from './noGordio';
import viriato from './viriato';
import grifo from './grifo';
import marosca from './marosca';
import sanzalas from './sanzalas';
import comandos from './comandos';
import fronteira from './fronteira';
import aldeamentos from './aldeamentos';
import guinePatrulhas from './guinePatrulhas';
import africanizacao from './africanizacao';
import tete from './tete';

export const EN_THEATRE: Record<string, EnTheatreProfile> = {
  op_tridente: tridente,
  op_mar_verde: marVerde,
  op_aguia: aguia,
  op_no_gordio: noGordio,
  op_norte: viriato,
  op_grifo: grifo,
  op_marosca: marosca,
  op_sanzalas: sanzalas,
  op_comandos: comandos,
  op_fronteira: fronteira,
  op_aldeamentos: aldeamentos,
  op_guine_patrulhas: guinePatrulhas,
  op_africanizacao: africanizacao,
  op_tete: tete,
};

export { EN_THEATRE_MAPS } from './maps';
export { EN_THEATRE_ROLES } from './roles';
export type {
  EnTheatreBlock,
  EnTheatreMap,
  EnTheatreOutcome,
  EnTheatrePhase,
  EnTheatreProfile,
  EnTheatreScene,
} from './types';
