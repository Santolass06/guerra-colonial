import type { GameState } from '../../sim/types';

export type EndingId = 'golpe' | 'abertura' | 'punho' | 'guerra';

export interface EndingDef {
  id: EndingId;
  kicker: string;
  title: string;
  paragraphs: string[];
  seeds: string[];
}

export function coupRisk(state: GameState): number {
  const m = state.meters;
  const f = state.flags;
  let risk = (100 - m.exercito) * 0.55 + (100 - m.autoridade) * 0.25 + (100 - m.opiniao) * 0.15;
  if (f.purgas1961) risk += 8;
  if (f.repressaoEstudantil) risk += 4;
  if (f.aberturaAbril1961) risk += 3;
  if (f.salazarDefesa) risk -= 3;
  if (m.internacional < 25) risk += 5;
  return Math.max(0, Math.min(100, Math.round(risk)));
}

export function computeEndingId(state: GameState): EndingId {
  const f = state.flags;
  const risk = coupRisk(state);
  if (risk >= 58 || state.meters.autoridade <= 30 || state.meters.exercito <= 28) return 'golpe';
  const reform =
    (f.moreiraApoiado ? 2 : f.reformaControlada ? 1 : 0) +
    (f.alfabetizacao ? 2 : f.estudosGerais ? 1 : 0) +
    (f.aberturaUniversitaria ? 2 : 0) +
    (f.autonomiaAceite ? 2 : f.federalismo ? 2 : 0) +
    (f.dialogoOnu ? 1 : 0) +
    (f.moreiraMantido ? 1 : 0) +
    (f.req_escola_sim ? 1 : 0) +
    (f.req_estudantes_sim ? 1 : 0);
  const hard =
    (f.purgas1961 ? 1 : 0) +
    (f.repressaoEstudantil ? 1 : 0) +
    (f.unitarismo ? 1 : 0) +
    (f.moreiraTravado || f.moreiraDemitido ? 1 : 0) +
    (f.censura1961 ? 1 : 0) +
    (f.goaResistir ? 1 : 0) +
    (f.req_milicias_sim ? 1 : 0) +
    (f.req_pide_sim ? 1 : 0);
  if (reform >= 6 && reform >= hard + 2) return 'abertura';
  if (hard >= 4 && hard > reform) return 'punho';
  return 'guerra';
}

function listPt(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

export function getEnding(id: EndingId, state: GameState): EndingDef {
  const f = state.flags;
  const endings: Record<EndingId, EndingDef> = {
    golpe: {
      id: 'golpe',
      kicker: 'Fim do Livro I · 1962',
      title: 'A Cadeira Treme',
      paragraphs: [
        'O Natal de 1962 é o mais frio que Lisboa lembra. Não é do tempo: é das casas onde se fala baixo. Nas messes de oficiais, entre copos e cigarros, o nome do Presidente do Conselho já não é pronunciado com respeito — é pronunciado com paciência.',
        'O Governo ganhou a guerra dos discursos e perdeu a confiança dos que têm as armas. A oficialidade que devia obedecer começa a perguntar em voz alta quem manda em quem. Não houve ainda um golpe; houve o ensaio geral. Quando a cadeira voltar a tremer, ninguém em São Bento saberá em quem confiar.',
      ],
      seeds: [
        'A conspiração militar cresce mais cedo e mais fundo: o 25 de Abril pode chegar antes de 1974 — ou tomar outra forma.',
        'A sucessão de 1968 torna-se imprevisível: os coronéis querem escolher o próximo Presidente do Conselho.',
      ],
    },
    abertura: {
      id: 'abertura',
      kicker: 'Fim do Livro I · 1962',
      title: 'A Semente',
      paragraphs: [
        'O ano fecha com um balanço que ninguém esperava há doze meses: o que o Governo prometeu, começou a cumprir-se — e ficou escrito em despachos, não só em discursos.',
        'Nada disto é uma vitória. A guerra continua, a PIDE continua, a censura continua, os colonos e os generais continuam à espreita. As reformas dentro do Estado Novo duram enquanto o chefe do Governo as quiser e conseguir. Fica uma semente — que pode crescer para a autonomia ou para a democracia, ou ser esmagada antes de dar fruto.',
      ],
      seeds: [
        'Autonomia e democratização ficam mais perto: o caminho das regiões autónomas e de uma abertura política deixa de ser teoria.',
        'A ala dura e os colonos tornam-se mais perigosos: cada reforma é um inimigo novo.',
      ],
    },
    punho: {
      id: 'punho',
      kicker: 'Fim do Livro I · 1962',
      title: 'O Punho Fechado',
      paragraphs: [
        'O ano fecha com as ruas caladas e os jornais alinhados. Os que pediam reformas foram calados ou demitidos; os que pediam autonomia foram vencidos no Conselho Ultramarino; nas universidades, ficou o silêncio.',
        'O Estado Novo parece mais forte do que nunca: ninguém o desafia em público. Mas há um preço escondido nas coisas que não se dizem: a juventude que espera a sua vez, os oficiais que recolhem a humilhação em silêncio, as províncias onde a única política que existe é a das armas. O punho fecha-se com força — e é quando fecha que o braço começa a cansar-se.',
      ],
      seeds: [
        'A guerra prolonga-se sem reformas: mais isolamento, mais desgaste, mais radicalização nas províncias.',
        'A mudança, quando vier, tenderá a ser ruptura e não transição.',
      ],
    },
    guerra: {
      id: 'guerra',
      kicker: 'Fim do Livro I · 1962',
      title: 'A Guerra Instalada',
      paragraphs: [
        'O ano fecha como começou: com a guerra. Em Angola, as colunas reocupam de dia o que a guerrilha disputa de noite; nos jornais oficiais, fala-se de calma e de progresso; nas casas onde falta gente, faz-se silêncio.',
        'As reformas que houve ficaram por consolidar. A ONU prepara novas resoluções. Em 1963, o fogo há-de chegar à Guiné; em 1964, a Moçambique. E em Lisboa, ninguém sabe ainda que esta guerra só acabará em 1974 — com uma revolução que ninguém previu. Ainda é possível mudar esse destino. Mas este ano não foi ele a mudá-lo.',
      ],
      seeds: [
        'A história segue o seu curso: Guiné (1963), Moçambique (1964), o desgaste, o 25 de Abril (1974).',
        'Ficam abertas as portas que o Governo não quis atravessar: autonomia, democratização, negociação.',
      ],
    },
  };
  const def = endings[id];
  let paragraphs = [...def.paragraphs];

  if (id === 'abertura') {
    const wins: string[] = [];
    if (f.alfabetizacao) wins.push('escolas primárias e um plano de alfabetização a arrancar em Angola e em Moçambique');
    else if (f.estudosGerais) wins.push('Estudos Gerais Universitários criados em Luanda e em Lourenço Marques');
    if (f.moreiraApoiado) wins.push('um Código do Trabalho Rural que entra em vigor em outubro');
    else if (f.reformaControlada) wins.push('um Código do Trabalho Rural publicado com desconfiança');
    if (f.autonomiaAceite) wins.push('um Conselho Ultramarino que admitiu escrever a palavra «autonomia» e estudar um estatuto para Cabo Verde');
    else if (f.federalismo) wins.push('um estudo de solução federal para o Ultramar, ainda embrulhado em resistências');
    if (f.aberturaUniversitaria) wins.push('estudantes que descobriram que a rua também é deles');
    if (f.dialogoOnu) wins.push('uma porta entreaberta em Nova Iorque');
    if (wins.length > 0) {
      paragraphs = [
        `O ano fecha com um balanço que ninguém esperava há doze meses: ${listPt(wins)}.`,
        def.paragraphs[1],
      ];
    }
  }

  if (id === 'punho') {
    const losses: string[] = [];
    if (f.repressaoEstudantil) losses.push('os estudantes voltaram às aulas com medo das listas de expulsão');
    if (f.moreiraDemitido || f.moreiraTravado) losses.push('as reformas do Ultramar ficaram sem padrinho');
    if (f.unitarismo) losses.push('a palavra «autonomia» foi riscada do parecer do Conselho Ultramarino');
    if (f.censura1961) losses.push('os jornais deixaram de contar o que custa a guerra');
    if (f.goaResistir) losses.push('Goa ficou como um luto que não se explica');
    if (losses.length > 0) {
      paragraphs = [
        `O ano fecha com as ruas caladas e os jornais alinhados: ${listPt(losses)}.`,
        def.paragraphs[1],
      ];
    }
  }

  const extra: string[] = [];
  if (id !== 'golpe') {
    const risk = coupRisk(state);
    if (risk >= 45) extra.push('O risco de golpe militar mantém-se alto: cada decisão futura pesará na balança.');
  }
  if (f.goaRendicao) extra.push('A rendição de Goa deixou uma ferida na ala dura: haverá quem chame fraco ao Presidente do Conselho.');
  if (f.goaResistir) extra.push('O mito de Goa resistente sobrevive: útil em comícios, inútil em negociações.');
  if (f.moreiraDemitido) extra.push('Adriano Moreira sai do Governo — regressará à cátedra e à memória das reformas que não foram.');
  if (f.moreiraMantido) extra.push('Adriano Moreira fica no Ultramar contra quase todos: é o escudo e o alvo do Presidente do Conselho.');
  if (f.tropasLocais)
    extra.push(
      'Os soldados angolanos e as milícias locais passaram a pesar no dispositivo em Angola; no fim da guerra serão cerca de metade do Exército em campanha. O que farão quando a guerra mudar?',
    );
  return { ...def, paragraphs, seeds: [...def.seeds, ...extra] };
}
