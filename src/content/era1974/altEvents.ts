import type { AltSceneDef } from '../../sim/sentiments';
import { ALT_SCENE_TURN } from '../../sim/sentiments';

/**
 * Livro VI alternative events (PREC, 1974–76). Triggered by the PREC currents and by the
 * decisions of the period; each fires once, before the regular scenes of the turn.
 * Speakers are fictional; political violence is attributed, never graphic.
 */
export const PREC_ALT_SCENES: AltSceneDef[] = [
  {
    id: 'prec_restauracao',
    turn: ALT_SCENE_TURN,
    fromTurn: 31,
    toTurn: 33,
    trigger: (s) =>
      (s.sentiments.monarquicos ?? 0) >= 36 &&
      (s.sentiments.conservadores ?? 0) >= 46 &&
      (s.meters.autoridade < 48 || s.flags.precSpinolaForte === true),
    eyebrow: 'Acontecimento alternativo · Lisboa',
    dateLabel: 'Salão de um palacete na Lapa, uma noite de crise',
    title: 'A Coroa como saída',
    blocks: [
      {
        kind: 'narrator',
        text: 'Com o País dividido entre a revolução das ruas e os quartéis, uma delegação invulgar bate à porta de São Bento: monárquicos de várias gerações, antigos integralistas, notáveis e dois oficiais reformados. Dizem que nem a República dos partidos nem a ditadura militar podem dar estabilidade a Portugal. Propõem uma «solução de cima»: um Rei como árbitro nacional ou, se a Coroa assustar demasiado, um Presidente-soldado com poderes excepcionais.',
      },
      {
        kind: 'narrator',
        text: 'A memória de 1910 ainda divide o País, mas o medo da guerra civil pesa mais do que a velha querela entre monárquicos e republicanos. Os conservadores prometem apoio nas câmaras e nos quartéis; os monárquicos garantem dinheiro e imprensa. A esquerda e os partidos republicanos já anunciaram manifestações para o dia seguinte.',
      },
      {
        kind: 'speech',
        speaker: 'Comendador Anselmo de Vilhena',
        role: 'Porta-voz da Causa do Rei',
        text: 'Senhor Presidente, não vimos restaurar o passado: vimos impedir o abismo. Um Rei ou um Presidente forte devolve ao País um árbitro que ninguém discute. Sem isso, dentro de um mês Portugal estará em guerra contra si próprio.',
      },
      {
        kind: 'narrator',
        text: 'O gabinete está dividido. Aceitar a restauração monárquica é romper com a República de 1910 e com a esquerda; escolher uma presidência forte é manter a fachada republicana com um poder acima dos partidos; recusar é apostar na legalidade democrática — e enfrentar quem controla as ruas e algumas unidades militares.',
      },
    ],
    daysLater: 'Uma semana depois',
    choices: [
      {
        id: 'restauracao',
        label: 'Aceitar a restauração da monarquia como autoridade de arbitragem nacional.',
        effects: {
          meters: { autoridade: 1, opiniao: -1 },
          sentiments: { monarquicos: 10, conservadores: 6, republicanos: -6, catolicos: 2 },
          flags: { precCoroaAceita: true },
        },
        outcome:
          'O Governo anuncia a abertura de conversações para restaurar a monarquia, «como garante da unidade nacional». Os monárquicos celebram; os partidos republicanos denunciam um golpe de Estado institucional; os quartéis moderados aceitam a solução como mal menor. Em poucos dias, Portugal deixa de ser uma república — sem que ninguém tenha votado nisso.',
      },
      {
        id: 'presidencia_forte',
        label: 'Aceitar uma Presidência forte, republicana e militar, acima dos partidos.',
        effects: {
          meters: { autoridade: 1, ordem: 1, opiniao: -1 },
          sentiments: { conservadores: 7, monarquicos: 3, republicanos: -3, comunistas: -2 },
          flags: { precPresidenteForte: true },
        },
        outcome:
          'O gabinete desenha uma reforma constitucional que dá ao Presidente poderes para demitir governos, dissolver assembleias e legislar por decreto. A forma republicana mantém-se; o poder concentra-se em Belém. Os conservadores aplaudem, a esquerda fala de «monarquia republicana» e o País entra num caminho de estabilidade sem liberdade.',
      },
      {
        id: 'republica_legal',
        label: 'Rejeitar a solução de cima e reafirmar a República democrática.',
        effects: {
          meters: { autoridade: 0.5, opiniao: 1 },
          sentiments: { monarquicos: -8, republicanos: 4, conservadores: -2 },
          flags: { precCoroaRecusada: true },
        },
        outcome:
          'O Governo recebe a delegação e responde com a Constituição na mão: não haverá Rei nem Presidente forte sem voto popular. Os monárquicos retiram-se ofendidos; os conservadores acusam o Governo de ingenuidade; a esquerda e os republicanos respiram. A democracia portuguesa ganha uma batalha importante — e continua a perder ruas para quem não acredita nela.',
      },
    ],
  },
  {
    id: 'prec_ordem_conservadora',
    turn: ALT_SCENE_TURN,
    fromTurn: 32,
    toTurn: 33,
    trigger: (s) =>
      (s.sentiments.catolicos ?? 0) >= 60 &&
      (s.sentiments.conservadores ?? 0) >= 48 &&
      (s.sentiments.retornados ?? 0) >= 44,
    eyebrow: 'Acontecimento alternativo · Braga',
    dateLabel: 'Marcha da maioria silenciosa, entre a Sé e o centro',
    title: 'A Marcha da Maioria Silenciosa',
    blocks: [
      {
        kind: 'narrator',
        text: 'Depois da missa, Braga enche-se de gente vinda de todo o Norte: famílias católicas, retornados de Angola e Moçambique, pequenos comerciantes, agricultores, jovens com lenços brancos. Não é um partido que os convoca: são as paróquias, as associações de retornados e as câmaras locais. Pedem «ordem, pão e respeito pela Portugal cristão» — e o fim das ocupações, das comissões revolucionárias e das campanhas anticlericais.',
      },
      {
        kind: 'narrator',
        text: 'À frente da marcha, autarcas e padres entregam um memorando: exigem um Governo de unidade nacional que ponha fim ao «caos revolucionário», proteja a propriedade e garanta as liberdades religiosas. Alguns grupos gritam palavras de ordem contra o PCP e o MFA; a polícia e a Guarda observam. Em Lisboa, os quartéis moderados perguntam se não será esta a «maioria silenciosa» que faltava.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Henrique de Almeida Pimentel',
        role: 'Porta-voz do movimento cívico do Norte',
        text: 'Senhor Presidente, não vimos pedir a ditadura: vimos pedir ordem. O povo do Norte quer trabalhar, rezar e viver em paz. Se o Governo não lhe der isso, haverá quem lho prometa — e não será com escrúpulos democráticos.',
      },
      {
        kind: 'narrator',
        text: 'O Governo pode apoiar a «maioria silenciosa» e governar à sua direita, defender a legalidade democrática e proteger a esquerda ameaçada, ou negociar com bispos e autarcas um pacto de paz social no Norte.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'ordem_restaurada',
        label: 'Apoiar a marcha e governar com a maioria silenciosa.',
        effects: {
          meters: { ordem: 1, autoridade: 1, opiniao: -1 },
          sentiments: { conservadores: 8, catolicos: 5, retornados: 2, comunistas: -5, republicanos: -4 },
          flags: { precOrdemRestaurada: true, precApoioNorte: true },
        },
        outcome:
          'O Governo alinha com a «maioria silenciosa»: suspende ocupações, revê as comissões de trabalhadores e promete ordem. O Norte aplaude; a esquerda radical e o PCP falam de golpe reaccionário e mobilizam as fábricas. Portugal entra numa espiral de confronto entre um Governo conservador e uma esquerda que já não acredita nas urnas.',
      },
      {
        id: 'legalidade_norte',
        label: 'Defender a legalidade democrática e proteger todos os partidos.',
        effects: {
          meters: { ordem: 1, autoridade: 0.5 },
          sentiments: { republicanos: 5, catolicos: -2, conservadores: -3, comunistas: 1 },
          flags: { precLegalidadeNorte: true },
        },
        outcome:
          'O Governo reconhece o direito de manifestação, mas recusa o ultimato e manda proteger as sedes da esquerda contra ataques. Os bispos moderados apoiam a contenção; os grupos mais radicalizados do Norte consideram-se traídos. A democracia aguenta a pressão — mas as paróquias e os quartéis começam a olhar para Lisboa como um inimigo.',
      },
      {
        id: 'pacto_norte_alt',
        label: 'Negociar com bispos e autarcas um pacto de paz social no Norte.',
        effects: {
          meters: { ordem: 0.5, autoridade: 0.5, opiniao: 1 },
          sentiments: { catolicos: 3, conservadores: 1, republicanos: 1, comunistas: -1 },
          flags: { precPactoNorte: true },
        },
        outcome:
          'O Governo recebe uma delegação de bispos, autarcas e associações de retornados e assina um pacto: as paróquias condenam a violência, o Governo suspende as acusações colectivas e cria programas de emprego no Norte. A marcha dissolve-se sem incidentes. Nem todos ficam satisfeitos, mas o País evita por agora uma guerra entre o Norte e Lisboa.',
      },
    ],
  },
  {
    id: 'prec_republica_popular',
    turn: ALT_SCENE_TURN,
    fromTurn: 32,
    toTurn: 34,
    trigger: (s) =>
      (s.sentiments.comunistas ?? 0) >= 58 &&
      (s.flags.precReformaAgraria === true ||
        s.flags.precCopconForte === true ||
        s.flags.precRadicaisVitoria === true ||
        s.flags.precNacionalizacao === true ||
        s.flags.precPoderPopular === true),
    eyebrow: 'Acontecimento alternativo · Lisboa',
    dateLabel: 'Plenário das comissões de trabalhadores, nos estaleiros',
    title: 'Todo o Poder aos Trabalhadores',
    blocks: [
      {
        kind: 'narrator',
        text: 'Nos estaleiros da Margem Sul, delegados de comissões de trabalhadores, soldados do COPCON, militantes do PCP e da extrema-esquerda aprovam uma moção que já circula em todo o País: «Todo o poder às comissões de trabalhadores e ao MFA revolucionário». Dizem que as eleições e a Assembleia Constituinte são instituições da burguesia; que a revolução só vencerá se o poder passar das urnas para os locais de trabalho e para os quartéis.',
      },
      {
        kind: 'narrator',
        text: 'Não é um golpe militar clássico: é um movimento de baixo, com raiz nas fábricas, nos bairros e em unidades do Exército. Os partidos moderados, a Igreja e os retornados observam com pavor; as chancelarias ocidentais já falam em «segunda Cuba». O Governo tem de decidir se cavalga este movimento, o contém ou o transforma em novo regime.',
      },
      {
        kind: 'speech',
        speaker: 'Delegada das comissões de trabalhadores',
        role: 'Operária metalúrgica, porta-voz do plenário',
        text: 'Senhor Presidente, durante cinquenta anos disseram-nos que a política era para os doutores. Agora que sabemos ler, queremos decidir. As fábricas são nossas, a terra é de quem a trabalha, e o poder deve estar onde está o trabalho.',
      },
      {
        kind: 'narrator',
        text: 'O Governo escolhe entre aprovar o poder popular, conter os radicais ou negociar um compromisso que reconheça as conquistas sociais sem entregar o Estado às comissões.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'poder_popular',
        label: 'Aprovar o poder popular e subordinar as eleições às comissões.',
        effects: {
          meters: { autoridade: -1, opiniao: -1, internacional: -2, economia: -2 },
          sentiments: { comunistas: 9, conservadores: -6, republicanos: -4, catolicos: -2 },
          flags: { precPoderPopular: true },
        },
        outcome:
          'O Governo reconhece as comissões de trabalhadores como base do poder e adia as eleições para «depois da vitória da revolução». A esquerda revolucionária celebra em êxtase; os partidos moderados e a Igreja são silenciados ou passam à clandestinidade. Portugal entra numa experiência de democracia popular que nenhum país ocidental reconhece — e que ainda não sabe se durará.',
      },
      {
        id: 'conter_radicais',
        label: 'Conter os radicais: reconhecer as conquistas sociais dentro da lei.',
        effects: {
          meters: { autoridade: 1, ordem: 0.5 },
          sentiments: { republicanos: 4, comunistas: -4, conservadores: 1, catolicos: 1 },
          flags: { precConterRadicais: true },
        },
        outcome:
          'O Governo mantém as nacionalizações e os direitos dos trabalhadores, mas submete as comissões à lei e garante as eleições. As comissões mais radicais falam de traição; os partidos moderados e os militares do Grupo dos Nove respiram. A revolução continua dentro do quadro democrático — por agora.',
      },
      {
        id: 'acordo_trabalhadores',
        label: 'Negociar um pacto social com as comissões e os partidos.',
        effects: {
          meters: { opiniao: 1, economia: 0.5 },
          sentiments: { republicanos: 2, comunistas: -1, catolicos: 1, retornados: 1 },
          flags: { precAcordoTrabalhadores: true },
        },
        outcome:
          'O Governo convoca as comissões, os sindicatos e os partidos para uma mesa de pacto social: salários, emprego, reforma agrária com compensações e confirmação das eleições. Nem os radicais nem a direita ficam satisfeitos, mas o País ganha uma trégua e uma Constituição possível.',
      },
    ],
  },
  {
    id: 'prec_guerra_civil',
    turn: ALT_SCENE_TURN,
    fromTurn: 33,
    toTurn: 34,
    trigger: (s) =>
      (s.sentiments.comunistas ?? 0) >= 54 &&
      (s.sentiments.conservadores ?? 0) >= 50 &&
      (s.meters.ordem < 52 ||
        s.flags.precMobilizacaoEsquerda === true ||
        s.flags.precApoioNorte === true ||
        s.flags.precEstadoEmergencia === true ||
        s.flags.precLeiMarcial === true),
    eyebrow: 'Acontecimento alternativo · Estradas do Norte',
    dateLabel: 'Novembro de 1975 · barricadas e comboios parados',
    title: 'O País Dividido',
    blocks: [
      {
        kind: 'narrator',
        text: 'O País divide-se em mapas que ninguém desenhou. No Norte e no Centro, grupos anticomunistas armados controlam estradas e pequenas cidades, recebem apoio de proprietários e de parte do clero, e atacam autocarros e sedes da esquerda. Em Lisboa e no Alentejo, comissões de trabalhadores e milícias de esquerda ocupam fábricas, revistam carros e detêm «reaccionários». Entre uns e outros, a Guarda e o Exército dividem-se em unidades que já não obedecem todas ao mesmo comando.',
      },
      {
        kind: 'narrator',
        text: 'Já não são apenas atentados atribuídos a redes clandestinas, como o ELP ou o MDLP: são confrontos abertos, reféns, comboios parados, cidades à beira de se declararem autónomas. O Governo recebe relatórios contraditórios: em Braga, autarcas pedem protecção contra «os comunistas»; em Setúbal, comissões exigem armas contra «os fascistas». O País caminha para uma guerra civil se alguém não travar a espiral.',
      },
      {
        kind: 'document',
        text: '«Não há monopólio da força do Estado em vários concelhos do Norte e do Centro. Grupos armados de sinal contrário desafiam-se em estradas nacionais; a população civil está entre os dois fogos. Situação susceptível de degenerar em conflito armado generalizado nas próximas semanas.» — relatório reservado',
      },
      {
        kind: 'narrator',
        text: 'O Governo pode propor um Governo de unidade nacional que desarme os dois lados, decretar lei marcial e esmagar um dos campos pela força, ou reconhecer o poder das comissões e das milícias populares. Cada caminho salva uma parte do País e perde a outra.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'unidade_nacional',
        label: 'Formar um Governo de unidade nacional e desarmar os grupos armados.',
        effects: {
          meters: { ordem: 1, autoridade: 1, opiniao: 1 },
          sentiments: { republicanos: 5, catolicos: 2, comunistas: -2, conservadores: -2 },
          flags: { precUnidadeNacional: true },
        },
        outcome:
          'O Governo reúne PS, PPD, CDS, PCP e militares moderados num pacto de emergência: entrega de armas, tréguas locais, presença do Exército nas estradas e um programa mínimo comum até às eleições. Não é uma paz perfeita: há prisões, desconfianças e grupos que não entregam as armas. Mas o comboio entre Lisboa e o Porto volta a circular — e o País evita, por pouco, a guerra civil.',
      },
      {
        id: 'lei_marcial',
        label: 'Decretar lei marcial e esmagar os grupos armados e as milícias.',
        effects: {
          meters: { ordem: 1, autoridade: 2, opiniao: -1, exercito: 0.5 },
          sentiments: { conservadores: 5, catolicos: 2, comunistas: -5, republicanos: -4 },
          flags: { precLeiMarcial: true },
        },
        outcome:
          'O Exército, sob comando dos oficiais moderados, ocupa as estradas e desarma uns e outros. As milícias de esquerda são dissolvidas, as comissões ocupadas e os grupos anticomunistas perseguidos — quando não integrados como auxiliares de ordem. A violência baixa, mas o País fica em estado de sítio e a democracia é adiada: a ordem venceu pela força, não pela lei.',
      },
      {
        id: 'autogestao',
        label: 'Reconhecer o poder das comissões e das milícias populares contra a reacção.',
        effects: {
          meters: { ordem: -2, autoridade: -2, internacional: -2 },
          sentiments: { comunistas: 5, conservadores: -5, republicanos: -3, catolicos: -2 },
          flags: { precAutogestao: true },
        },
        outcome:
          'O Governo arma as comissões, legaliza as milícias populares e lança uma ofensiva contra as redes anticomunistas do Norte. O Porto e Braga são cercados por milícias; há combates em várias cidades. A esquerda fala de vitória; o País entra numa espiral de violência muito próxima da guerra civil — e nenhum dos lados parece capaz de a parar.',
      },
    ],
  },
];
