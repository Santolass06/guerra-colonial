import type { DoctrineId, OperationDef } from '../../sim/types';

export const DOCTRINES: Record<
  DoctrineId,
  { name: string; blurb: string; detail: string; accent: string }
> = {
  movel: {
    name: 'Golpe rápido e mobilidade',
    blurb: 'Colunas ligeiras, helicópteros e acções de surpresa.',
    detail:
      'É a doutrina que mais rende em combate e melhor usa a aviação, à custa de mais baixas civis e de menos apoio entre as populações.',
    accent: '#7a2e25',
  },
  ocupacao: {
    name: 'Ocupação e controlo das populações',
    blurb: 'Guarnições, aldeamentos e presença permanente no terreno.',
    detail:
      'Consolida o controlo do território e, com investimento, ganha apoio; dispersa o esforço militar e faz mais baixas civis.',
    accent: '#2f4a3a',
  },
  psicossocial: {
    name: 'Acção psicológica e reformas',
    blurb: 'Convencer antes de vencer: escolas, serviços e informação.',
    detail:
      'Ganha apoio entre as populações e poupa vidas, sobretudo com investimento em desenvolvimento e educação; sem tropas suficientes, quase não trava a guerrilha.',
    accent: '#8a6a2f',
  },
};

export const OPERATIONS: OperationDef[] = [
  {
    id: 'op_norte',
    name: 'Operação de reocupação do Norte',
    blurb:
      'Colunas mistas, pára-quedistas e aviação de apoio para reocupar povoações e reabrir fazendas no Norte de Angola.',
    cost: 180,
    minTroops: 12,
    fromTurn: 1,
    toTurn: 2,
    effortBonus: 7,
    extraGovDead: 95,
    extraCivDead: 850,
    extraGuerDead: 210,
    note: 'Disponível em 1961, com pelo menos 12 mil homens em Angola.',
  },
  {
    id: 'op_fronteira',
    name: 'Operação de interdição da fronteira',
    blurb:
      'Patrulhas e postos ao longo da fronteira com o Congo para cortar as rotas de infiltração da UPA e o reabastecimento das bases no exterior.',
    cost: 220,
    minTroops: 20,
    fromTurn: 3,
    toTurn: 5,
    effortBonus: 3,
    extraGovDead: 40,
    extraCivDead: 250,
    extraGuerDead: 90,
    flag: 'fronteiraInterditada',
    note: 'Disponível em 1962, com pelo menos 20 mil homens em Angola. Reduz a recuperação da guerrilha no trimestre seguinte.',
  },
];

export function operationAvailable(
  op: OperationDef,
  turn: number,
  troopsAfterOrders: number,
  flags: Record<string, number | string | boolean>,
): boolean {
  if (turn < op.fromTurn || turn > op.toTurn) return false;
  if (troopsAfterOrders < op.minTroops) return false;
  if (op.id === 'op_fronteira' && flags.opFronteiraFeita === true) return false;
  return true;
}
