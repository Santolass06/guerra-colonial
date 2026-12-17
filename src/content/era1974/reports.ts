import type { GameState } from '../../sim/types';
import { isPositiveDemocracySettlement } from './endings';

/** Narrative paragraphs for a PREC period report. Decisions leave marks; no war statistics are invented. */
export function precReportNarrative(
  state: GameState,
  committedItems: { title: string; answer: string; cost: number }[],
): string[] {
  const f = state.flags;
  const out: string[] = [];
  switch (state.turn) {
    case 30:
      out.push(
        f.precPcpNoGoverno === true
          ? 'O primeiro Governo Provisório tomou posse com ministros comunistas. A esquerda saiu à rua a aplaudir; os quartéis moderados e a imprensa católica falam de alarme. A revolução ganhou base operária e uma frente de desconfiança à direita.'
          : f.precPcpFora === true
            ? 'O Governo Provisório tomou posse sem o PCP. O centro e a Igreja respiraram; as fábricas e os bairros passaram a falar de «traidores de Abril». A revolução ficou com dois Governos: o de São Bento e o das ruas.'
            : 'O Governo Provisório tomou posse sem o PCP, mas com garantias de que não seria perseguido. A esquerda aceitou a solução com desconfiança; os quartéis moderados continuam a vigiar.',
      );
      out.push(
        f.precArgelLusaka === true
          ? 'A descolonização entrou na via rápida: as negociações com o PAIGC e a FRELIMO começaram e o direito à independência deixou de ser uma ameaça para se tornar um calendário. Os colonos e a direita falam de entrega; o Mundo reconhece a coragem de negociar.'
          : f.precReterUltramar === true
            ? 'O Governo anunciou que as províncias ficam retidas até haver garantias para os portugueses. Os colonos aplaudem; os movimentos de libertação e a ONU denunciam um recuo. A guerra continua em três frentes.'
            : 'O Governo propôs consultar as populações antes de negociar. A iniciativa soa a boa intenção, mas o PAIGC e a FRELIMO já disseram que não esperam por referendos: a guerra continua.',
      );
      out.push(
        f.precSpinolaForte === true
          ? 'Spínola manteve-se em Belém com poderes reforçados. A direita católica e os notáveis respiram; as fábricas e os bairros ocuparam-se em protesto. O Presidente e a rua olham-se como dois exércitos.'
          : f.precSpinolaCaiu === true
            ? 'Spínola demitiu-se; Costa Gomes assumiu a Presidência. O MFA e a esquerda sentem-se donos de Abril; o centro e a direita falam de golpe de esquerda e começam a organizar-se nas associações, nas câmaras e nos quartéis.'
            : 'Spínola demitiu-se e Costa Gomes preside; a crise fechou-se sem tiros nem vencedores claros. O País ganhou algumas semanas para respirar.',
      );
      break;
    case 31:
      out.push(
        f.precNacionalizacao === true
          ? 'A resposta ao 11 de Março foi a nacionalização da banca e o Conselho da Revolução. A esquerda fala de vitória histórica; a Igreja, os patrões e os militares moderados falam de socialização forçada. A revolução mudou de velocidade.'
          : f.prec11MarModerado === true
            ? 'O Governo conteve a resposta ao 11 de Março em nacionalizações limitadas e numa frente democrática larga. A esquerda radical fala de traição; o centro e os moderados ganham espaço, mas o Verão continua quente.'
            : 'A ala militar revolucionária e o COPCON ganharam iniciativa na segurança. Os partidos moderados perdem poder; a Igreja denuncia uma «ditadura militar de esquerda»; os conservadores refugiam-se na clandestinidade.',
      );
      out.push(
        f.precEleicoesAdiadas === true
          ? 'As eleições para a Constituinte foram adiadas e substituídas por assembleias populares. O PCP e a esquerda radical aplaudem; PS, PPD, CDS e Igreja denunciam um golpe. O Mundo fala de democracia popular e as chancelarias fecham-se.'
          : f.precEleicoesSemPacto === true
            ? 'As eleições realizaram-se sem pacto com o MFA. A vontade popular está mais livre e mais frágil: ninguém sabe se os militares respeitarão o resultado.'
            : 'O Pacto MFA-Partidos foi assinado e a Constituinte eleita em liberdade. O País tem uma Assembleia com quem falar e o Mundo democrático reconhece Portugal.',
      );
      out.push(
        f.precCopconDissolvido === true
          ? 'As forças irregulares do COPCON foram dissolvidas; a ordem pública passou para o Exército e a Guarda, com protestos da esquerda radical.'
          : f.precCopconApoiado === true
            ? 'O COPCON recebeu meios e iniciativa; nas ruas, os grupos de esquerda sentem-se protegidos e a direita fala de milícias armadas.'
            : f.precCopconLimitado === true
              ? 'O COPCON ficou submetido ao Conselho da Revolução; a autoridade formal do Estado saiu reforçada, mas as comissões de trabalhadores continuam a armar-se.'
              : '',
      );
      out.push(
        f.precReformaAgraria === true
          ? 'A reforma agrária avançou no Alentejo: terras ocupadas por comissões e cooperativas, latifundiários em fuga. A produção caiu nas grandes explorações; a esquerda fala de justiça histórica e o Governo não pensa em voltar atrás.'
          : f.precReformaTravada === true
            ? 'As nacionalizações e a reforma agrária foram suspensas. A economia respira; a esquerda radical fala de traição e as comissões de trabalhadores prometem resistir.'
            : 'A banca foi nacionalizada com compensações e a reforma agrária travou. O centro aplaude a prudência; a esquerda diz que a revolução parou a meio.',
      );
      break;
    case 32:
      out.push(
        f.precGovernoPS === true || f.precRespeitarEleicoes === true
          ? 'O resultado das urnas foi respeitado: o PS, partido mais votado, assumiu o Governo com o mandato de 25 de Abril. A direita e a Igreja reconhecem a legitimidade do voto; a esquerda radical fala de traição à revolução.'
          : f.precPartilhaPoder === true
            ? 'O Governo partilhou o poder com o MFA e o PCP apesar do resultado eleitoral. O PS, o PPD e o CDS denunciam fraude; parte dos seus militantes passa à oposição. As urnas foram respeitadas no papel e desmentidas na prática.'
            : f.precFrentePopular === true
              ? 'Um Governo de frente popular com o PCP e a esquerda radical tomou posse contra o resultado das urnas. O centro e a direita sentem-se roubados; a Igreja e os retornados falam de revolução contra a Nação.'
              : 'O Governo aceitou o voto e acelerou as reformas sociais sem esperar pela Constituição. O centro aplaude a democracia e assusta-se com a pressa; a direita fala de «via chilena para o comunismo».',
      );
      out.push(
        f.precIntegracaoRetornados === true || f.precAcolhimentoRetornados === true
          ? 'Centenas de milhares de retornados começaram a ser recebidos com centros de acolhimento, documentos e programas de trabalho. É caro e confuso, mas as famílias já não dormem ao relento.'
          : f.precCamposRetornados === true
            ? 'Os retornados passam por centros de triagem e campos temporários. A ordem mantém-se e os custos são menores; as imagens de famílias atrás de redes alimentam o ressentimento.'
            : f.precRetornadosAbandonados === true
              ? 'O Estado deixou os retornados entregues às famílias, às paróquias e às misericórdias. Nos bairros do Norte e da cintura de Lisboa cresce um rancor que os grupos da direita radical vão capitalizar.'
              : 'Os retornados continuam a chegar às centenas de milhares; o Estado responde com medidas avulsas e as câmaras fazem o que podem.',
      );
      out.push(
        'Moçambique, Cabo Verde e São Tomé e Príncipe são independentes; Angola prepara-se para Novembro e Timor debate-se entre partidos. A descolonização deixou de ser uma política para se tornar um facto consumado.',
      );
      break;
    case 33:
      out.push(
        f.precFirmezaDemocratica === true || f.precLegalidadeDemocratica === true
          ? 'O Governo defendeu a legalidade democrática: a Guarda e o Exército escoltaram sedes de todos os partidos e os atentados diminuíram. A violência não desapareceu, mas o Estado reafirmou o seu monopólio da força e da lei.'
          : f.precEstadoSitio === true || f.precEstadoEmergencia === true
            ? 'O estado de emergência e as tropas ocuparam o Norte e o Centro. Os atentados diminuíram, mas as prisões em massa e os abusos envenenaram a relação entre o Governo e as populações.'
            : f.precMobilizacaoEsquerda === true
              ? 'Trabalhadores e milícias de esquerda mobilizaram-se contra a «reacção». Responderam aos ataques com ocupações, piquetes e violência; o Norte católico e os retornados sentem-se cercados e os quartéis moderados preparam uma solução de força.'
              : 'A violência do Verão Quente prolongou-se: sedes de partidos e jornais atacadas, mortos no Norte e no Centro, autoria atribuída a grupos anticomunistas clandestinos sem comando único comprovado.',
      );
      out.push(
        f.precNoveVitoria === true
          ? 'O 25 de Novembro fechou o PREC radical: os pára-quedistas renderam-se, Otelo e Fabião foram afastados, o COPCON dissolveu-se e o VI Governo retomou funções. A esquerda revolucionária fala de golpe moderado; a maioria do País, cansada de violência, respira.'
          : f.precRadicaisVitoria === true
            ? 'O Governo alinhou com os amotinados e o 25 de Novembro venceu. Otelo e o COPCON tomaram a dianteira; os oficiais moderados foram afastados e o Grupo dos Nove desmantelado. Metade do Exército, da Igreja e das classes médias está contra o novo poder.'
            : f.precNoveNegociado === true
              ? 'O Governo negociou uma saída política com os amotinados. Evitou-se o banho de sangue, mas ninguém foi verdadeiramente derrotado: o COPCON mantém influência, os moderados desconfiam e o acordo é frágil.'
              : 'O 25 de Novembro abriu uma crise de poder em Lisboa: os pára-quedistas ocuparam bases aéreas, Costa Gomes declarou estado de sítio na região de Lisboa e os oficiais do Grupo dos Nove recuperaram o controlo.',
      );
      out.push(
        f.precProtecaoIgreja === true
          ? 'O Governo protegeu as paróquias do Norte e condenou a campanha anticlerical; o clero moderado apoia a contenção, mas os grupos anticomunistas sentem-se autorizados.'
          : f.precRepressaoNorte === true
            ? 'A polícia e o Exército actuaram contra as organizações anticomunistas do Norte; os conservadores e parte do clero falam de perseguição religiosa.'
            : f.precPactoNorte === true
              ? 'Bispos, autarcas e associações do Norte assinaram um pacto de paz social: as paróquias condenam os atentados e o Governo suspende as acusações colectivas aos católicos.'
              : 'O Norte continua dividido entre paróquias, retornados, comissões de trabalhadores e grupos armados.',
      );
      break;
    case 34: {
      const positive = isPositiveDemocracySettlement(f);
      const path = positive ? '' : typeof f.precCaminho === 'string' ? f.precCaminho : '';
      out.push(
        path === 'guerra-civil'
          ? 'A Assembleia Constituinte não conseguiu aprovar uma Constituição aceite por todos: o texto ficou suspenso no meio da crise e o País é governado por decretos de emergência e por comandos locais.'
          : path === 'presidencialismo-spinolista'
            ? 'A Constituição foi outorgada ou aprovada sob tutela: o texto consagra uma democracia de fachada com um Presidente forte e partidos vigiados.'
            : f.precConstituicaoCompromisso === true
              ? 'A 2 de Abril de 1976, a Constituinte aprovou um texto de compromisso: democracia pluralista e conquistas de Abril. O País tem uma lei fundamental que pode ser cumprida por todos os que aceitem as regras do jogo.'
              : f.precConstituicaoRevolucionaria === true
                ? 'A Constituição consagrou a transição para o socialismo e o poder popular. A esquerda radical celebra; o centro e a direita denunciam uma Constituição de partido e as chancelarias ocidentais fecham a torneira.'
                : f.precConstituicaoConservadora === true
                  ? 'A revisão conservadora devolveu propriedade e limitou nacionalizações e reforma agrária. A Igreja e os retornados aplaudem; o PCP abandona a Assembleia e a esquerda fala de golpe constitucional.'
                  : 'A Assembleia Constituinte aprovou a Constituição da República, em vigor a 25 de Abril de 1976; o texto é um compromisso difícil entre partidos, Exército e movimentos sociais.',
      );
      out.push(
        path === 'guerra-civil'
          ? 'Não houve eleições livres: com o País dividido em zonas de influência e unidades militares em confronto, o Governo governa por decreto e a democracia fica adiada por tempo indeterminado.'
          : path === 'republica-popular' || f.precConstituicaoRevolucionaria === true
            ? 'As eleições foram subordinadas ao poder popular ou adiadas; as comissões de trabalhadores e a esquerda revolucionária tomam a dianteira e a revolução devora os seus próprios moderados.'
            : path === 'ordem-conservadora' || f.precConstituicaoConservadora === true
              ? 'As eleições foram adiadas ou limitadas e um Governo forte governa por decreto, em nome da Nação e da paz social; a democracia chega pela metade, com um Parlamento fraco e um Presidente tutelar.'
              : f.precEleicoes1976 === true && f.precTutelaMilitar !== true && f.precPresidenteForte !== true
                ? 'A 25 de Abril de 1976, o País votou nas primeiras legislativas livres em cinquenta anos; o PS venceu e o Governo eleito tomou posse. A 27 de Junho, Ramalho Eanes foi eleito Presidente. O ciclo aberto em 1961 fechou-se com eleições verdadeiras.'
                : f.precTutelaMilitar === true
                  ? 'As eleições realizaram-se, mas o Conselho da Revolução mantém poderes de veto e tutela sobre o Governo. A democracia nasce de fachada: vota-se, mas quem manda ainda passa por quartéis e gabinetes militares.'
                  : f.precPresidenteForte === true || path === 'presidencialismo-spinolista'
                    ? 'O novo Presidente recebeu poderes excepcionais e governa com um executivo militarizado. A ordem voltou às ruas e a economia estabilizou; a democracia nasceu com um tutor.'
                    : 'As eleições legislativas de 25 de Abril de 1976 e a eleição presidencial de Junho realizaram-se em liberdade; o País prepara-se para o primeiro Governo constitucional.',
      );
      out.push(
        'Angola tornou-se independente a 11 de Novembro de 1975; Timor-Leste foi proclamado a 28 de Novembro e invadido pela Indonésia a 7 de Dezembro; os retornados continuam a chegar. A descolonização terminou; o que se fará com as suas feridas ainda está por decidir.',
      );
      break;
    }
      out.push(
        'Angola tornou-se independente a 11 de Novembro de 1975; Timor-Leste foi proclamado a 28 de Novembro e invadido pela Indonésia a 7 de Dezembro; os retornados continuam a chegar. A descolonização terminou; o que se fará com as suas feridas ainda está por decidir.',
      );
      break;
    default:
      break;
  }
  if (committedItems.length > 0) {
    const parts = committedItems.map((it) => `${it.title} — «${it.answer}»`);
    out.push(`Decisões do período: ${parts.join('; ')}.`);
  }
  return out;
}

export function precReportWarnings(state: GameState): string[] {
  const f = state.flags;
  const m = state.meters;
  const s = state.sentiments;
  const w: string[] = [];
  const comun = s.comunistas ?? 44;
  const cons = s.conservadores ?? 38;
  if (comun >= 60 && cons >= 55) {
    w.push('O País está dividido em dois campos mobilizados: comunistas e conservadores podem arrastar Portugal para a guerra civil.');
  }
  if (m.ordem < 35) w.push('A ordem pública está a desfazer-se: grupos armados e milícias desafiam o Estado nas ruas e nas estradas.');
  if (m.autoridade < 30) w.push('A autoridade do Governo está em farrapos: cada instituição segue a sua própria política.');
  if (m.economia < 30) w.push('A economia está à beira do colapso: desemprego, escassez e fuga de capitais.');
  if (m.opiniao < 30) w.push('A opinião pública está exausta: manifestações, greves e violência sucedem-se sem que o Governo consiga responder.');
  if (f.precMobilizacaoEsquerda === true) w.push('A mobilização da esquerda nas ruas radicalizou o conflito com o Norte católico e os retornados.');
  if (!isPositiveDemocracySettlement(f) && (f.precEstadoSitio === true || f.precEstadoEmergencia === true || f.precLeiMarcial === true)) {
    w.push('O estado de excepção está em vigor: a ordem foi restaurada pela força e as liberdades estão suspensas.');
  }
  if (f.precRetornadosAbandonados === true) w.push('Milhares de retornados continuam sem tecto nem trabalho: o ressentimento alimenta os grupos anticomunistas.');
  return w;
}

export function precReportPress(state: GameState): { paper: string; line: string }[] {
  const f = state.flags;
  const m = state.meters;
  const s = state.sentiments;
  const lines: { paper: string; line: string }[] = [];
  switch (state.turn) {
    case 30:
      lines.push(
        { paper: 'A Hora Nova', line: f.precArgelLusaka === true ? '«NEGOCIAÇÃO COM PAIGC E FRELIMO: A GUERRA PODE ACABAR»' : '«GOVERNO PROMETE ORDEM E DESCOLONIZAÇÃO»' },
        { paper: 'Avante! (clandestino)', line: f.precPcpNoGoverno === true ? '«O POVO GANHOU UM GOVERNO COM COMUNISTAS»' : '«SEM O PCP NÃO HÁ REVOLUÇÃO»' },
        { paper: 'A Voz do Norte', line: '«SPÍNOLA OU O CAOS: O NORTE PEDE ORDEM»' },
      );
      break;
    case 31:
      lines.push(
        { paper: 'A Hora Nova', line: f.precEleicoesAdiadas === true ? '«ELEIÇÕES ADIADAS: ASSEMBLEIAS POPULARES SUBSTITUEM URNAS»' : '«CONSTITUINTE MARCADA PARA 25 DE ABRIL»' },
        { paper: 'Avante! (clandestino)', line: f.precNacionalizacao === true ? '«BANCA NACIONALIZADA: A REVOLUÇÃO AVANÇA»' : '«O 11 DE MARÇO EXIGE RESPOSTA REVOLUCIONÁRIA»' },
        { paper: 'A Voz do Norte', line: '«NACIONALIZAÇÕES E REFORMA AGRÁRIA: ONDE VAMOS PARAR?»' },
      );
      break;
    case 32:
      lines.push(
        { paper: 'A Hora Nova', line: f.precPartilhaPoder === true ? '«GOVERNO DE PARTILHA: PS DENUNCIA FRAUDE»' : '«PS VENCE ELEIÇÕES: 91,7% DOS PORTUGUESES VOTARAM»' },
        { paper: 'Avante! (clandestino)', line: f.precReformaAgraria === true ? '«TERRA PARA QUEM A TRABALHA»' : '«AS URNAS NÃO APAGAM ABRIL»' },
        { paper: 'A Voz do Norte', line: f.precAcolhimentoRetornados === true ? '«RETORNADOS: PLANO NACIONAL DE ACOLHIMENTO»' : '«RETORNADOS CHEGAM A LISBOA SEM TECTO NEM TRABALHO»' },
      );
      break;
    case 33:
      lines.push(
        { paper: 'A Hora Nova', line: f.precNoveVitoria === true ? '«25 DE NOVEMBRO: MODERADOS RECUPERAM O CONTROLO»' : '«LISBOA EM ESTADO DE SÍTIO: PÁRA-QUEDISTAS OCUPAM BASES AÉREAS»' },
        { paper: 'Avante! (clandestino)', line: f.precMobilizacaoEsquerda === true ? '«TRABALHADORES CONTRA A REACÇÃO»' : '«DEFENDER A LEGALIDADE E OS PARTIDOS»' },
        { paper: 'A Voz do Norte', line: f.precProtecaoIgreja === true ? '«IGREJA PROTEGIDA: O NORTE RESPIRA»' : '«ATENTADOS E MARCHAS: O NORTE CONTRA O CAOS»' },
      );
      break;
    case 34:
      lines.push(
        { paper: 'A Hora Nova', line: f.precEleicoes1976 === true ? '«25 DE ABRIL DE 1976: PS VENCE PRIMEIRAS ELEIÇÕES LIVRES»' : '«CONSTITUIÇÃO APROVADA: ELEIÇÕES EM ABRIL»' },
        { paper: 'Avante! (clandestino)', line: f.precConstituicaoRevolucionaria === true ? '«CONSTITUIÇÃO PARA O SOCIALISMO»' : '«CONQUISTAS DE ABRIL NA LEI FUNDAMENTAL»' },
        { paper: 'A Voz do Norte', line: m.economia < 40 ? '«PÃO E ORDEM: O PAÍS PEDE ESTABILIDADE»' : '«PORTUGAL PREPARA O FUTURO»' },
      );
      break;
    default:
      break;
  }
  lines.push({
    paper: 'Correspondência de Londres',
    line:
      (s.conservadores ?? 38) >= 55
        ? '«A Europa observa com apreensão a deriva conservadora de Lisboa.»'
        : (s.comunistas ?? 44) >= 60
          ? '«Moscovo fala de vitória histórica; Washington fala de segunda Cuba.»'
          : '«Em Lisboa, os diplomatas trocam embaixadas por telefones: Portugal pode tornar-se uma democracia como as outras.»',
  });
  return lines;
}
