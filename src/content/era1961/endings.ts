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
    (f.req_escolas_1965 ? 1 : 0) +
    (f.gesto226 ? 1 : 0) +
    (f.emigracaoLegal ? 1 : 0) +
    (f.dialogoIgreja ? 1 : 0) +
    (f.teteDesenvolvimento ? 1 : 0) +
    (f.brigadas1967 ? 1 : 0) +
    (f.amnistiaDesertores ? 1 : 0) +
    (f.req_bolsas_1966 ? 1 : 0) +
    (f.req_professora_chai ? 1 : 0) +
    (f.req_professores_colocados ? 1 : 0) +
    (f.req_escolas_1968 ? 1 : 0) +
    (f.abertura1968 ? 2 : 0) +
    (f.consulta1968 ? 2 : 0);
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
    (f.aguiaContinuar ? 1 : 0) +
    (f.recusa226 ? 1 : 0) +
    (f.rigorDesertores ? 1 : 0) +
    (f.vigiarIgreja ? 1 : 0) +
    (f.censuraCheias ? 1 : 0) +
    (f.linhaDura1968 ? 1 : 0);
  if (reform >= 16 && reform >= hard + 2) return 'abertura';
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
      kicker: 'Fim do Livro IV · 1968',
      title: 'A Cadeira Treme',
      paragraphs: [
        'Setembro de 1968. Salazar cai em Agosto, é operado a 7 de Setembro e sofre um AVC a 16. A 26, Américo Tomás exonera-o; a 27, o sucessor toma posse. Mas o País que herda não é o mesmo que Salazar deixou em 1961: três frentes de guerra, um Exército cansado e uma oficialidade que já não confia em quem manda.',
        'O novo Governo nasce sem autoridade bastante para se impor aos militares que o toleram. Nas messes, entre copos e cigarros, fala-se em «salvação nacional»; em Lisboa, ninguém sabe quem manda em quem. Não houve ainda um golpe; houve o ensaio geral. Quando a cadeira voltar a tremer, ninguém em São Bento saberá em quem confiar.',
      ],
      seeds: [
        'O novo Presidente do Conselho governa sob tutela militar: cada decisão pesa numa balança com coronéis.',
        'A guerra entra em 1969 com três frentes e um Exército dividido entre obedecer e conspirar.',
        'O 25 de Abril pode chegar antes de 1974 — ou tomar outra forma.',
      ],
    },
    abertura: {
      id: 'abertura',
      kicker: 'Fim do Livro IV · 1968',
      title: 'A Semente',
      paragraphs: [
        'Setembro de 1968. Salazar cai em Agosto, é operado a 7 de Setembro e sofre um AVC a 16. A 26, Américo Tomás exonera-o; a 27, o sucessor toma posse. O País que herda é ainda o Estado Novo — com três frentes de guerra, censura e PIDE — mas traz consigo oito anos de reformas e promessas que já não se podem apagar sem custo.',
        'Nada disto é uma vitória. A guerra continua em Angola, na Guiné e em Moçambique, a PIDE continua, a censura continua, os colonos e os generais continuam à espreita. As reformas dentro do Estado Novo duram enquanto o chefe do Governo as quiser e conseguir — e o novo chefe não é o velho. Fica uma semente: pode crescer para a autonomia ou para a democracia, ou ser esmagada antes de dar fruto.',
      ],
      seeds: [
        'Autonomia e democratização ficam mais perto: o caminho das regiões autónomas e de uma abertura política deixa de ser teoria.',
        'A ala dura e os colonos tornam-se mais perigosos: cada reforma é um inimigo novo.',
        'O novo Governo tem de escolher entre cumprir as promessas e enfrentar quem sempre as combateu.',
      ],
    },
    punho: {
      id: 'punho',
      kicker: 'Fim do Livro IV · 1968',
      title: 'O Punho Fechado',
      paragraphs: [
        'Setembro de 1968. Salazar cai em Agosto, é operado a 7 de Setembro e sofre um AVC a 16. A 26, Américo Tomás exonera-o; a 27, o sucessor toma posse. O País que herda é o que o punho fechado construiu: três frentes em guerra, jornais alinhados, uma ONU desafiada e uma oposição sem voz dentro de portas.',
        'O Estado Novo parece mais forte do que nunca: ninguém o desafia em público. Mas há um preço escondido nas coisas que não se dizem: a juventude que emigra, os oficiais que recolhem a humilhação em silêncio, as províncias onde a única política que existe é a das armas. O punho fecha-se com força — e é quando fecha que o braço começa a cansar-se.',
      ],
      seeds: [
        'A guerra prolonga-se sem reformas: mais isolamento, mais desgaste, mais radicalização nas províncias.',
        'A mudança, quando vier, tenderá a ser ruptura e não transição.',
        'O novo Governo herda o punho fechado — e a factura por manter a mão cerrada durante mais seis anos.',
      ],
    },
    guerra: {
      id: 'guerra',
      kicker: 'Fim do Livro IV · 1968',
      title: 'A Guerra Instalada',
      paragraphs: [
        'Setembro de 1968. Salazar cai em Agosto, é operado a 7 de Setembro e sofre um AVC a 16. A 26, Américo Tomás exonera-o; a 27, o sucessor toma posse. O País que herda é o de sempre: três frentes acesas, uma economia que cresce enquanto emigra, uma Igreja dividida e uma oposição que espera.',
        'As reformas que houve ficaram por consolidar. A FRELIMO instala-se no planalto dos Macondes e desce para Tete, o PAIGC volta às bolanhas depois de cada operação, a UNITA cresce no Leste de Angola, a Rodésia e a África do Sul são os vizinhos que restam. A guerra só acabará em 1974 — com uma revolução que ninguém previu. Ainda é possível mudar esse destino. Mas estes oito anos não foram eles a mudá-lo.',
      ],
      seeds: [
        'A história segue o seu curso: o desgaste, a Primavera Marcelista, o 25 de Abril (1974).',
        'Ficam abertas as portas que o Governo não quis atravessar: autonomia, democratização, negociação.',
        'O novo Presidente do Conselho governa com o fantasma de Salazar em São Bento — e com os generais à porta.',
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
    if (f.gesto226) wins.push('um gesto mínimo em resposta à Resolução 226');
    if (f.emigracaoLegal) wins.push('uma emigração legal negociada com Paris');
    if (f.dialogoIgreja) wins.push('um canal aberto com a hierarquia e os missionários');
    if (f.teteDesenvolvimento) wins.push('estradas e escolas ao lado das guarnições em Tete');
    if (f.brigadas1967) wins.push('brigadas de estudantes apoiadas no socorro às cheias de 1967');
    if (f.amnistiaDesertores) wins.push('uma amnistia para os rapazes que não se apresentaram');
    if (f.req_bolsas_1966) wins.push('bolsas para os alunos do curso de professores de Malanje');
    if (f.req_professora_chai) wins.push('uma segunda professora em Chai');
    if (f.req_professores_colocados) wins.push('os primeiros professores colocados nas escolas rurais de Malanje');
    if (f.req_escolas_1968) wins.push('o primeiro liceu de Malanje');
    if (f.abertura1968) wins.push('uma porta aberta para uma solução política');
    if (f.consulta1968) wins.push('a promessa de uma consulta nacional sobre o Ultramar');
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
    if (f.recusa226) losses.push('a Resolução 226 foi recusada em bloco');
    if (f.rigorDesertores) losses.push('os faltosos e refratários continuaram perseguidos');
    if (f.vigiarIgreja) losses.push('a PIDE passou a vigiar missionários');
    if (f.censuraCheias) losses.push('as cheias de 1967 foram cobertas por censura e prisões');
    if (f.linhaDura1968) losses.push('a linha dura ficou traçada para 1969');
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
  if (f.recrutamentoLocal) extra.push('Angola entra em 1969 com companhias de soldados da terra e as primeiras promoções de cabos e sargentos africanos.');
  if (f.impostoTransaccoes) extra.push('O Imposto sobre as Transações fica: a guerra passa a ser paga no balcão de todas as lojas.');
  if (f.africanizacao || f.opAfricanizacao) extra.push('O Exército em Angola é cada vez mais africano — e isso mudará o que se passa depois de 1974.');
  if (f.spinolaApoiado) extra.push('Spínola governa a Guiné com meios e prestígio próprios; em 1969, o seu nome já pesa em Lisboa.');
  if (f.canalUnita) extra.push('O canal discreto com Savimbi no Leste fica conhecido por poucos — e será lembrado quando a UNITA crescer.');
  return { ...def, paragraphs, seeds: [...def.seeds, ...extra] };
}


export type SuccessorId = 'caetano' | 'moreira' | 'nogueira' | 'deslandes';

export interface SuccessorDef {
  id: SuccessorId;
  name: string;
  title: string;
  portrait: string;
  kicker: string;
  paragraphs: string[];
  seeds: string[];
}

export const SUCCESSORS: Record<SuccessorId, SuccessorDef> = {
  caetano: {
    id: 'caetano',
    name: 'Marcelo Caetano',
    title: 'Presidente do Conselho · 27 de setembro de 1968',
    portrait: 'caetano',
    kicker: 'O sucessor · a continuidade',
    paragraphs: [
      'A 26 de setembro de 1968, Américo Tomás exonera Salazar por razões de saúde e nomeia Marcelo Caetano, professor de Direito, antigo reitor e membro do Conselho de Estado. A 27, Caetano toma posse com a promessa de «continuidade que é movimento» e de um Governo de «homens comuns».',
      'Caetano herda o Estado Novo inteiro — três frentes de guerra, a PIDE, a censura e o compromisso de defender as províncias ultramarinas. Promete uma «evolução na continuidade» e uma Primavera que os ultras e o Presidente Tomás tratarão de limitar. Salazar fica em São Bento, informado por um jornal falso de que ainda governa.',
    ],
    seeds: [
      'Primavera Marcelista: eleições de 1969, Ala Liberal, revisão constitucional de 1971 com «autonomia progressiva» — e o fecho gradual da abertura.',
      'A guerra continua em três frentes: Spínola na Guiné (1968–73), Nó Górdio em Moçambique (1970), Mar Verde (1970), o desgaste até 1974.',
      'Salazar vive até 27 de Julho de 1970 no centro de uma ficção de poder; quando morrer, Caetano fica sem o mito e com os generais.',
    ],
  },
  moreira: {
    id: 'moreira',
    name: 'Adriano Moreira',
    title: 'Presidente do Conselho · 27 de setembro de 1968',
    portrait: 'moreira',
    kicker: 'O sucessor · a reforma com continuidade',
    paragraphs: [
      'Depois de consultar o Conselho de Estado e os chefes militares, Américo Tomás escolhe Adriano Moreira — o ministro do Ultramar que sobreviveu às batalhas de 1961–62 e que o País identifica com as reformas sociais e com a promessa de autonomia progressiva. A 27 de setembro de 1968, Moreira toma posse com um mandato para reformar sem romper.',
      'O novo Presidente do Conselho herda o Estado Novo e as três frentes de guerra, mas também o crédito das reformas que fez e a memória de não ter cedido às pressões dos colonos e dos generais. A PIDE e Tomás vigiam-no; a oposição pergunta se a autonomia é degrau para a independência ou forma de manter o império.',
    ],
    seeds: [
      'Autonomia progressiva a sério: estatutos, conselhos eleitos e negociação possível com a Guiné e Cabo Verde (a semente de Senghor).',
      'A ala dura e os colonos resistem: cada avanço reforming enfrenta o Exército, a PIDE e os interesses de Angola e Moçambique.',
      'Em 1974, a questão já não será se haverá independência, mas se Portugal a negociará ou a perderá nas ruas.',
    ],
  },
  nogueira: {
    id: 'nogueira',
    name: 'Alberto Franco Nogueira',
    title: 'Presidente do Conselho · 27 de setembro de 1968',
    portrait: 'nogueira',
    kicker: 'O sucessor · o punho fechado',
    paragraphs: [
      'Os generais e a ala dura impõem a Américo Tomás o nome de Alberto Franco Nogueira, ministro dos Negócios Estrangeiros desde 1961, voz de «orgulhosamente sós» e adversário implacável de qualquer entendimento com a ONU ou com os movimentos. A 27 de setembro de 1968, Nogueira toma posse com um programa de resistência total.',
      'O novo Presidente do Conselho governa com o Exército, a PIDE e a União Nacional, sem uma única abertura política. A guerra continua em três frentes e o País aprofunda o isolamento, encostado à África do Sul e à Rodésia. Salazar fica em São Bento, informado por um jornal falso de que ainda governa.',
    ],
    seeds: [
      'Guerra sem fim nem negociação: mais isolamento, mais emigração, mais pressão internacional.',
      'A tentação militar: Deslandes, Kaúlza e os generais sentem-se autorizados a tratar o País como quartel.',
      'Quando a guerra se tornar insustentável, a mudança não virá de cima — virá de uma revolução.',
    ],
  },
  deslandes: {
    id: 'deslandes',
    name: 'General Venâncio Deslandes',
    title: 'Presidente do Conselho de uma junta de salvação nacional · 27 de setembro de 1968',
    portrait: 'deslandes',
    kicker: 'O sucessor · a tutela militar',
    paragraphs: [
      'Sem confiança num Governo que perdeu a rua e os quartéis, os chefes militares fecham o caminho a Caetano. Américo Tomás, sem alternativa que se imponha, chama o general Venâncio Deslandes — chefe do Estado-Maior-General das Forças Armadas — para liderar uma «junta de salvação nacional» com o PIDE e os ultras. A 27 de setembro de 1968, Deslandes toma posse.',
      'O novo Governo promete ordem, austeridade e vitória militar. Governa por despacho militar, com o País em três frentes e uma oficialidade dividida entre obedecer e conspirar. Salazar fica em São Bento, informado por um jornal falso de que ainda governa.',
    ],
    seeds: [
      'Uma junta militar governa Portugal: mais censura, mais guerra, mais tutela dos quartéis.',
      'Os capitães e os tenentes que servem nas três frentes tornam-se o único contrapoder organizado.',
      'Em 1974, a queda do regime será militar, rápida e confusa — ou não haverá 1974 como o conhecemos.',
    ],
  },
};

export function computeSuccessor(state: GameState, endingId: EndingId): SuccessorId {
  if (endingId === 'golpe') return 'deslandes';
  if (endingId === 'punho') return 'nogueira';
  if (endingId === 'abertura') {
    const reformRecord =
      state.flags.moreiraMantido === true ||
      state.flags.moreiraApoiado === true ||
      state.flags.consultaNacional1963 === true ||
      state.flags.autonomia1963 === true ||
      state.flags.abertura1965 === true ||
      state.flags.consulta1968 === true ||
      state.flags.abertura1968 === true;
    const moreiraStrong =
      (state.flags.moreiraMantido === true || state.flags.moreiraApoiado === true) && reformRecord;
    return moreiraStrong ? 'moreira' : 'caetano';
  }
  return 'caetano';
}
