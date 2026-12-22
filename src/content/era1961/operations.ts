import type { BranchId, DoctrineAxis, GameState, OperationDef, Orders } from '../../sim/types';
import { yearOfTurn } from './briefings';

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
    flag: 'viriatoFeita',
    oneShot: true,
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
    flag: 'sanzalasFeita',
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
    flag: 'comandosFeito',
    note: 'Disponível em 1961–62, com pelo menos 18 mil homens e Fuzileiros ≥ 30%.',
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
    flag: 'opFronteiraFeita',
    oneShot: true,
    note: 'Disponível em 1962, com pelo menos 20 mil homens; só pode ser lançada uma vez. Reduz a recuperação da guerrilha no trimestre seguinte.',
  },
  {
    id: 'op_aldeamentos',
    name: 'Aldeamentos e campos de cultivo no Norte',
    blurb:
      'Programa de reordenamento rural em Angola: aldeamentos junto às guarnições, campos de cultivo e estradas de acesso, para separar as populações da guerrilha.',
    cost: 150,
    minTroops: 18,
    fromTurn: 5,
    toTurn: 8,
    effortBonus: 1.8,
    extraGovDead: 15,
    extraCivDead: 110,
    extraGuerDead: 35,
    flag: 'aldeamentos',
    note: 'Disponível em 1962–63, com Ocupação ≥ 40% e pelo menos 18 mil homens em Angola.',
    requires: { axis: { ocupacao: 40 } },
  },
  {
    id: 'op_guine_patrulhas',
    theatre: 'guine',
    name: 'Patrulhas navais e fluviais na Guiné',
    blurb:
      'Lanchas e destacamentos de fuzileiros patrulham os rios e as bolanhas do sul da Guiné, cortando as rotas de infiltração do PAIGC a partir de Conacri.',
    cost: 140,
    minTroops: 0,
    fromTurn: 6,
    toTurn: 8,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    flag: 'guinePatrulhasFeita',
    note: 'Disponível em 1963. Faz recuar a guerrilha na Guiné e segura o controlo das bolanhas e dos rios.',
  },
  {
    id: 'op_tridente',
    theatre: 'guine',
    name: 'Operação Tridente — reconquista das ilhas de Como',
    blurb:
      'Ofensiva convencional de 71 dias com o Batalhão de Cavalaria 490 (BCav 490), fuzileiros, pára-quedistas, artilharia e aviação para reconquistar as ilhas de Caiar, Como e Catungo, bases do PAIGC no sul da Guiné.',
    cost: 170,
    minTroops: 0,
    fromTurn: 9,
    toTurn: 9,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    note: 'Disponível em 1964. Reconquista as ilhas de Como e faz recuar a guerrilha na Guiné — mas o PAIGC regressa quando a força se retira.',
  },
  {
    id: 'op_aguia',
    theatre: 'mocambique',
    name: 'Operação Águia — Maconde, Cabo Delgado',
    blurb:
      'Agrupamento 23 (BCaç 558 e BCaç de Nampula), artilharia e aviação varrem o planalto dos Macondes entre o Rovuma e o Messalo, em fases de nomadização.',
    cost: 260,
    minTroops: 0,
    fromTurn: 13,
    toTurn: 13,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    note: 'Disponível em 1965. Golpeia as bases da FRELIMO no planalto; a guerrilha evita a batalha e a população do planalto afasta-se.',
    flag: 'aguiaFeita',
  },
  {
    id: 'op_grifo',
    theatre: 'guine',
    name: 'Operação Grifo — emboscada no corredor de Guileje',
    blurb:
      'Pára-quedistas da companhia AB2 montam uma emboscada a uma coluna do PAIGC no corredor de Guileje, no sul da Guiné.',
    cost: 70,
    minTroops: 0,
    fromTurn: 15,
    toTurn: 15,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    flag: 'grifoFeito',
    note: 'Disponível em 1966. Emboscada dura no corredor de Guileje: a coluna é atingida, mas um capitão português morre e não há crédito político.',
  },
  {
    id: 'op_africanizacao',
    name: 'Recrutamento local e tropas africanas',
    blurb:
      'Reforço do recrutamento de soldados angolanos para as fileiras do Exército, com instrução em português e promoção de cabos e sargentos da terra.',
    cost: 120,
    minTroops: 18,
    fromTurn: 15,
    toTurn: 23,
    effortBonus: 2.2,
    extraGovDead: 10,
    extraCivDead: 50,
    extraGuerDead: 35,
    flag: 'africanizacao',
    note: 'Disponível em 1966–68, com pelo menos 18 mil homens em Angola. Aumenta o esforço de guerra em Angola e prepara um Exército mais africano.',
  },
  {
    id: 'op_tete',
    theatre: 'mocambique',
    name: 'Sector F — Tete e Cahora Bassa',
    blurb:
      'Novo comando militar em Tete, com guarnições, engenheiros e estradas para proteger a fronteira com a Zâmbia e o futuro da barragem de Cahora Bassa.',
    cost: 190,
    minTroops: 0,
    fromTurn: 20,
    toTurn: 23,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    note: 'Disponível em 1967–68. Segura a fronteira de Tete e o corredor do Zambeze antes de a FRELIMO lá chegar.',
    flag: 'sectorF',
  },
  {
    id: 'op_mar_verde',
    theatre: 'guine',
    name: 'Operação Mar Verde — Conacri',
    blurb:
      'Raid anfíbio de fuzileiros e dissidentes guineenses contra Conacri para derrubar Sékou Touré, neutralizar o PAIGC e libertar 26 prisioneiros portugueses.',
    cost: 220,
    minTroops: 0,
    fromTurn: 25,
    toTurn: 25,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    note: 'Disponível em 1970. Alto risco: liberta os prisioneiros, mas Touré sobrevive, Cabral está ausente e a ONU e a OUA condenam Portugal.',
  },
  {
    id: 'op_no_gordio',
    theatre: 'mocambique',
    name: 'Operação Nó Górdio — planalto dos Macondes',
    blurb:
      'A maior ofensiva da guerra: mais de 8 000 homens, comandos, pára-quedistas, fuzileiros, artilharia e aviação cercam as bases da FRELIMO no planalto dos Macondes.',
    cost: 280,
    minTroops: 0,
    fromTurn: 25,
    toTurn: 25,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    note: 'Disponível em 1970. Vitória política e mediática; as bases são encontradas abandonadas e a FRELIMO desloca-se para Tete.',
  },
  {
    id: 'op_marosca',
    theatre: 'mocambique',
    name: 'Operação Marosca — represália em Tete',
    blurb:
      'Acção de represália contra povoações suspeitas de apoiar a FRELIMO no distrito de Tete, mantida em segredo e sem comunicado.',
    cost: 100,
    minTroops: 0,
    fromTurn: 27,
    toTurn: 27,
    effortBonus: 1,
    extraGovDead: 0,
    extraCivDead: 0,
    extraGuerDead: 0,
    note: 'Disponível em 1972. Represália secreta: efeito local imediato, mas o escândalo internacional acaba por vir ao de cima.',
  },
];

export function requirementText(op: OperationDef): string {
  const parts: string[] = [];
  if (op.theatre === 'guine') parts.push('Guiné');
  if (op.theatre === 'mocambique') parts.push('Moçambique');
  if (op.fromTurn >= 0) {
    const from = yearOfTurn(op.fromTurn);
    const to = yearOfTurn(op.toTurn);
    parts.push(from === to ? `${from}` : `${from}–${to}`);
  }
  if (op.minTroops > 0) parts.push(`≥ ${op.minTroops} mil homens`);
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
  operationProgress: GameState['operationProgress'],
): string | null {
  const progress = operationProgress[op.id];
  if (progress?.status === 'emCurso') return 'Operação em curso';
  if (op.oneShot && (progress || (op.flag && flags[op.flag] === true))) return 'Já foi lançada';
  if (turn < op.fromTurn || turn > op.toTurn) return 'Fora do período disponível';
  if ((op.theatre ?? 'angola') === 'angola' && troopsAfterOrders < op.minTroops) {
    return `Requer ${op.minTroops} mil homens em Angola`;
  }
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
  operationProgress: GameState['operationProgress'],
): boolean {
  return operationBlockedReason(op, turn, troopsAfterOrders, flags, orders, operationProgress) === null;
}
