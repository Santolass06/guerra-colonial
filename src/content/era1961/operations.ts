import type { BranchId, DoctrineAxis, OperationDef, Orders } from '../../sim/types';

export const MAX_OPERATIONS = 2;

export const OPERATIONS: OperationDef[] = [
  {
    id: 'op_norte',
    name: 'Operação Viriato — reocupação do Norte',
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
    note: 'Disponível em 1961, com pelo menos 12 mil homens em Angola e Mobilidade ≥ 30%.',
    requires: { axis: { mobilidade: 30 } },
  },
  {
    id: 'op_sanzalas',
    name: 'Campanha de acção psicológica nas sanzalas',
    blurb:
      'Equipas de informação, escolas e serviços junto das populações rurais, com cobertura da Força Aérea, para separar a guerrilha do povo.',
    cost: 110,
    minTroops: 8,
    fromTurn: 1,
    toTurn: 4,
    effortBonus: 1.5,
    extraGovDead: 10,
    extraCivDead: 80,
    extraGuerDead: 40,
    flag: 'psicoSanzalas',
    note: 'Disponível em 1961–62, com Acção Psicológica ≥ 35%. Apoio +2 e guerrilha mais lenta no trimestre seguinte.',
    requires: { axis: { psicossocial: 35 } },
  },
  {
    id: 'op_comandos',
    name: 'Golpe de mão dos Fuzileiros contra bases da UPA',
    blurb:
      'Operação sensível e de curta duração: desembarque, assalto a acampamentos e captura de material, conduzida por Fuzileiros e Comandos.',
    cost: 170,
    minTroops: 18,
    fromTurn: 2,
    toTurn: 5,
    effortBonus: 4.5,
    extraGovDead: 30,
    extraCivDead: 60,
    extraGuerDead: 260,
    note: 'Disponível em 1962, com pelo menos 18 mil homens e Fuzileiros ≥ 30%.',
    requires: { branch: { fuzileiros: 30 } },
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
    note: 'Disponível em 1962, com pelo menos 20 mil homens; só pode ser lançada uma vez. Reduz a recuperação da guerrilha no trimestre seguinte.',
  },
];

export function requirementText(op: OperationDef): string {
  const parts: string[] = [];
  if (op.fromTurn >= 0) {
    const years = ['1961', '1961', '1961', '1961', '1962', '1962', '1962'];
    parts.push(`${years[op.fromTurn]}–${years[op.toTurn]}`);
  }
  parts.push(`≥ ${op.minTroops} mil homens`);
  if (op.requires?.axis) {
    for (const [k, v] of Object.entries(op.requires.axis)) {
      const labels: Record<DoctrineAxis, string> = { mobilidade: 'Mobilidade', ocupacao: 'Ocupação', psicossocial: 'Acção psicológica' };
      parts.push(`${labels[k as DoctrineAxis]} ≥ ${v}%`);
    }
  }
  if (op.requires?.branch) {
    for (const [k, v] of Object.entries(op.requires.branch)) {
      const labels: Record<BranchId, string> = { exercito: 'Exército', forcaAerea: 'Força Aérea', fuzileiros: 'Fuzileiros' };
      parts.push(`${labels[k as BranchId]} ≥ ${v}%`);
    }
  }
  return parts.join(' · ');
}

/** Returns null when available, otherwise the reason why not. */
export function operationBlockedReason(
  op: OperationDef,
  turn: number,
  troopsAfterOrders: number,
  flags: Record<string, number | string | boolean>,
  orders: Pick<Orders, 'ramos' | 'doutrina'>,
): string | null {
  if (turn < op.fromTurn || turn > op.toTurn) return 'Fora do período disponível';
  if (troopsAfterOrders < op.minTroops) return `Requer ${op.minTroops} mil homens em Angola`;
  if (op.id === 'op_fronteira' && flags.opFronteiraFeita === true) return 'Já foi lançada';
  if (op.requires?.axis) {
    for (const [k, v] of Object.entries(op.requires.axis)) {
      if (orders.doutrina[k as DoctrineAxis] < (v ?? 0)) {
        const labels: Record<DoctrineAxis, string> = { mobilidade: 'Mobilidade', ocupacao: 'Ocupação', psicossocial: 'Acção psicológica' };
        return `Requer ${labels[k as DoctrineAxis]} ≥ ${v}%`;
      }
    }
  }
  if (op.requires?.branch) {
    for (const [k, v] of Object.entries(op.requires.branch)) {
      if (orders.ramos[k as BranchId] < (v ?? 0)) {
        const labels: Record<BranchId, string> = { exercito: 'Exército', forcaAerea: 'Força Aérea', fuzileiros: 'Fuzileiros' };
        return `Requer ${labels[k as BranchId]} ≥ ${v}%`;
      }
    }
  }
  return null;
}

export function operationAvailable(
  op: OperationDef,
  turn: number,
  troopsAfterOrders: number,
  flags: Record<string, number | string | boolean>,
  orders: Pick<Orders, 'ramos' | 'doutrina'>,
): boolean {
  return operationBlockedReason(op, turn, troopsAfterOrders, flags, orders) === null;
}
