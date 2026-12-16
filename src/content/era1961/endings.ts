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
    (f.req_estudantes_sim ? 1 : 0) +
    (f.consultaNacional1963 ? 1 : 0) +
    (f.autonomia1963 ? 1 : 0) +
    (f.amnistia1963 ? 1 : 0) +
    (f.req_professores_sim ? 1 : 0) +
    (f.quadriculaGuine ? 1 : 0) +
    (f.dialogoMocambique1964 ? 1 : 0) +
    (f.abertura1965 ? 1 : 0) +
    (f.aldeamentosMocambique ? 1 : 0) +
    (f.sancoesRodesia ? 2 : 0) +
    (f.req_professores_1964 ? 1 : 0) +
    (f.req_escolas_1965 ? 1 : 0);
  const hard =
    (f.purgas1961 ? 1 : 0) +
    (f.repressaoEstudantil ? 1 : 0) +
    (f.unitarismo ? 1 : 0) +
    (f.moreiraTravado || f.moreiraDemitido ? 1 : 0) +
    (f.censura1961 ? 1 : 0) +
    (f.goaResistir ? 1 : 0) +
    (f.req_milicias_sim ? 1 : 0) +
    (f.req_pide_sim ? 1 : 0) +
    (f.linhaFirme1963 ? 1 : 0) +
    (f.recusaOua ? 1 : 0) +
    (f.recusa183 ? 1 : 0) +
    (f.ofensivaGuine ? 1 : 0) +
    (f.delgadoPropaganda ? 1 : 0) +
    (f.orgulhosamente1965 ? 1 : 0) +
    (f.recusaSancoesRodesia ? 1 : 0) +
    (f.aguiaContinuar ? 1 : 0);
  if (reform >= 11 && reform >= hard + 2) return 'abertura';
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
      kicker: 'Fim do Livro III · 1965',
      title: 'A Cadeira Treme',
      paragraphs: [
        'O Natal de 1965 é o mais frio que Lisboa lembra. Não é do tempo: é das casas onde se fala baixo. Nas messes de oficiais, entre copos e cigarros, o nome do Presidente do Conselho já não é pronunciado com respeito — é pronunciado com paciência.',
        'O Governo ganhou a guerra dos discursos e perdeu a confiança dos que têm as armas. Três frentes, três teatros, três Exércitos que se sentem esquecidos em Lisboa. Não houve ainda um golpe; houve o ensaio geral. Quando a cadeira voltar a tremer, ninguém em São Bento saberá em quem confiar.',
      ],
      seeds: [
        'A conspiração militar cresce mais cedo e mais fundo: o 25 de Abril pode chegar antes de 1974 — ou tomar outra forma.',
        'A sucessão de 1968 torna-se imprevisível: os coronéis querem escolher o próximo Presidente do Conselho.',
        'A guerra entra em 1966 com três frentes abertas e um Exército dividido entre obedecer e conspirar.',
      ],
    },
    abertura: {
      id: 'abertura',
      kicker: 'Fim do Livro III · 1965',
      title: 'A Semente',
      paragraphs: [
        'O ano de 1965 fecha com um balanço que ninguém esperava há cinco anos: o que o Governo prometeu, começou a cumprir-se — e ficou escrito em despachos e em cartas, não só em discursos. Três frentes de guerra e, ainda assim, em Lisboa houve quem falasse de consulta, de autonomia, de amnistia, de escolas e de negociar.',
        'Nada disto é uma vitória. A guerra continua em Angola, na Guiné e em Moçambique, a PIDE continua, a censura continua, os colonos e os generais continuam à espreita. As reformas dentro do Estado Novo duram enquanto o chefe do Governo as quiser e conseguir. Fica uma semente — que pode crescer para a autonomia ou para a democracia, ou ser esmagada antes de dar fruto.',
      ],
      seeds: [
        'Autonomia e democratização ficam mais perto: o caminho das regiões autónomas e de uma abertura política deixa de ser teoria.',
        'A ala dura e os colonos tornam-se mais perigosos: cada reforma é um inimigo novo.',
        'Em 1966–68, a sucessão de Salazar e o cansaço da guerra vão testar as promessas feitas.',
      ],
    },
    punho: {
      id: 'punho',
      kicker: 'Fim do Livro III · 1965',
      title: 'O Punho Fechado',
      paragraphs: [
        '1965 fecha com as ruas caladas, os jornais alinhados e três frentes em guerra. Os que pediam reformas foram calados ou demitidos; a ONU foi desafiada; Delgado morreu sem inquérito; em Nova Iorque, a delegação portuguesa prepara respostas como quem prepara trincheiras.',
        'O Estado Novo parece mais forte do que nunca: ninguém o desafia em público. Mas há um preço escondido nas coisas que não se dizem: a juventude que emigra, os oficiais que recolhem a humilhação em silêncio, as províncias onde a única política que existe é a das armas. O punho fecha-se com força — e é quando fecha que o braço começa a cansar-se.',
      ],
      seeds: [
        'A guerra prolonga-se sem reformas: mais isolamento, mais desgaste, mais radicalização nas províncias.',
        'A mudança, quando vier, tenderá a ser ruptura e não transição.',
        'Em 1968, quando a cadeira vagar, os ultras terão força para tentar escolher o sucessor — e o custo será a guerra que continua.',
      ],
    },
    guerra: {
      id: 'guerra',
      kicker: 'Fim do Livro III · 1965',
      title: 'A Guerra Instalada',
      paragraphs: [
        '1965 fecha como abriu: com a guerra. Em Angola, na Guiné e em Moçambique, as colunas reocupam de dia o que a guerrilha disputa de noite; nos jornais oficiais, fala-se de calma e de progresso; nas casas onde falta gente, faz-se silêncio.',
        'As reformas que houve ficaram por consolidar. A FRELIMO instalou-se no planalto dos Macondes, o PAIGC volta às bolanhas depois de cada operação, a Rodésia e a África do Sul são os únicos vizinhos que restam. E em Lisboa, ninguém sabe ainda que esta guerra só acabará em 1974 — com uma revolução que ninguém previu. Ainda é possível mudar esse destino. Mas estes cinco anos não foram eles a mudá-lo.',
      ],
      seeds: [
        'A história segue o seu curso: o desgaste, a sucessão de 1968, o 25 de Abril (1974).',
        'Ficam abertas as portas que o Governo não quis atravessar: autonomia, democratização, negociação.',
        'Em 1966–68, a guerra entra em anos decisivos: mais tropas, mais emigração, mais cansaço — e a saúde de Salazar como relógio.',
      ],
    },
  };
  const def = endings[id];
  let paragraphs = [...def.paragraphs];

  if (id === 'abertura') {
    const wins: string[] = [];
    if (f.alfabetizacao) wins.push('escolas primárias e um plano de alfabetização a arrancar em Angola e em Moçambique');
    else if (f.estudosGerais) wins.push('Estudos Gerais Universitários criados em Luanda e em Lourenço Marques');
    if (f.moreiraApoiado) wins.push('um Código do Trabalho Rural que entra em vigor em Outubro');
    else if (f.reformaControlada) wins.push('um Código do Trabalho Rural publicado com desconfiança');
    if (f.autonomiaAceite) wins.push('um Conselho Ultramarino que admitiu escrever a palavra «autonomia» e estudar um estatuto para Cabo Verde');
    else if (f.federalismo) wins.push('um estudo de solução federal para o Ultramar, ainda embrulhado em resistências');
    if (f.aberturaUniversitaria) wins.push('estudantes que descobriram que a rua também é deles');
    if (f.dialogoOnu) wins.push('uma porta entreaberta em Nova Iorque');
    if (f.consultaNacional1963) wins.push('a promessa de um «acto solene e público» sobre a política ultramarina');
    if (f.autonomia1963) wins.push('um estudo de autonomia progressiva para as províncias');
    if (f.amnistia1963) wins.push('uma amnistia limitada e uma resposta escrita à Resolução 183');
    if (f.req_professores_sim) wins.push('um curso de professores em Malanje');
    if (f.quadriculaGuine) wins.push('uma quadrícula que protegeu as populações da Guiné');
    if (f.dialogoMocambique1964) wins.push('uma porta entreaberta para falar com a FRELIMO');
    if (f.abertura1965) wins.push('uma abertura política discreta depois de «orgulhosamente sós»');
    if (f.aldeamentosMocambique) wins.push('postos de saúde e escolas no planalto dos Macondes');
    if (f.sancoesRodesia) wins.push('a adesão às sanções contra a Rodésia, ao lado de Londres');
    if (f.req_professores_1964) wins.push('livros e cadernos para o curso de professores de Malanje');
    if (f.req_escolas_1965) wins.push('uma escola com telhado em Chai');
    if (wins.length > 0) {
      paragraphs = [
        `O ano fecha com um balanço que ninguém esperava há dois anos: ${listPt(wins)}.`,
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
    if (f.recusa183) losses.push('a Resolução 183 foi recusada em bloco');
    if (f.linhaFirme1963) losses.push('a porta do «acto solene e público» ficou fechada');
    if (f.recusaOua) losses.push('Lisboa recusou sentar-se com a OUA');
    if (f.ofensivaGuine) losses.push('a Guiné continuou entregue às grandes operações');
    if (f.delgadoPropaganda) losses.push('a morte de Delgado foi explicada como ajuste de contas da oposição');
    if (f.orgulhosamente1965) losses.push('o discurso de «orgulhosamente sós» fechou a porta política');
    if (f.recusaSancoesRodesia) losses.push('Portugal recusou as sanções contra a Rodésia');
    if (f.aguiaContinuar) losses.push('o planalto dos Macondes ficou sem população e sem paz');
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
  if (f.consultaNacional1963) extra.push('A ideia do «acto solene e público» fica no ar: em 1964, há quem a queira levar a votos e quem a queira enterrar.');
  if (f.autonomia1963) extra.push('A autonomia progressiva entrou no vocabulário do Governo; os colonos e os generais tomaram nota.');
  if (f.amnistia1963) extra.push('A amnistia limitada de 1963 abre uma fresta: os presos que saíram contam o que viram.');
  if (f.recusa183) extra.push('A recusa da Resolução 183 fecha a porta de Nova Iorque por mais um ano.');
  if (f.sancoesRodesia) extra.push('A adesão às sanções contra a Rodésia isolou Lisboa de Salisbury e de Pretória — e deixou Moçambique mais exposto a oeste.');
  if (f.recusaSancoesRodesia) extra.push('A recusa das sanções contra a Rodésia manteve o corredor de Moçambique aberto — e Londres mais longe.');
  if (f.delgadoInquerito) extra.push('O inquérito à morte de Delgado ficou em águas de bacalhau; em Paris, a oposição chama-lhe farsa.');
  if (f.delgadoSilencio) extra.push('O silêncio sobre a morte de Delgado transformou-o no mártir que nunca foi em vida.');
  if (f.quadriculaGuine) extra.push('Na Guiné, a quadrícula de Schulz deixou escolas, poços e estradas onde antes só havia guarnições.');
  if (f.aldeamentosMocambique) extra.push('No planalto dos Macondes, os postos de saúde e as escolas começaram a fazer o que a Águia não fez.');
  return { ...def, paragraphs, seeds: [...def.seeds, ...extra] };
}
