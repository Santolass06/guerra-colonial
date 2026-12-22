import type { GameState, SceneDef } from '../../sim/types';
import type { Lang } from '../../i18n';

/**
 * Private-life layer: the house of São Bento, the small household and old friendships.
 * All private-life characters are fictional; Salazar's documented austerity is the foundation,
 * and any intimacy beyond friendship is counterfactual fiction (codex flags).
 */

interface PrivateDelta {
  saude: number;
  casa: number;
}

export const PRIVATE_BASE = { saude: 58, casa: 42 };

/** Deltas keyed by `${sceneId}:${choiceId}`; stats are derived from the stored choice flags. */
export const PRIVATE_DELTAS: Record<string, PrivateDelta> = {
  'priv_t0:cozinha': { saude: 5, casa: 8 },
  'priv_t0:gabinete': { saude: -7, casa: -3 },
  'priv_t0:convidar': { saude: 3, casa: 3 },
  'priv_t1:caminhada': { saude: 8, casa: 3 },
  'priv_t1:trabalho': { saude: -6, casa: -2 },
  'priv_t1:volta_carro': { saude: 4, casa: 2 },
  'priv_t2:falar_goa': { saude: 4, casa: 7 },
  'priv_t2:escrever': { saude: -7, casa: -2 },
  'priv_t2:passeio_noite': { saude: 5, casa: 1 },
  'priv_t3:semana': { saude: 2, casa: 7 },
  'priv_t3:dias': { saude: 1, casa: 3 },
  'priv_t3:recusar': { saude: -2, casa: -6 },
  'priv_t4:despedida': { saude: 3, casa: 8 },
  'priv_t4:substituir': { saude: 0, casa: -4 },
  'priv_t4:poucos_anos': { saude: -1, casa: 3 },
  'priv_t5:ceia': { saude: 5, casa: 8 },
  'priv_t5:trabalhar': { saude: -6, casa: -4 },
  'priv_t5:brinde': { saude: 2, casa: 5 },
  'priv_t6:jantar': { saude: 5, casa: 7 },
  'priv_t6:ministros': { saude: -2, casa: -2 },
  'priv_t6:trabalhar': { saude: -6, casa: -3 },
  'priv_t7:ouvir': { saude: 4, casa: 6 },
  'priv_t7:fechar': { saude: -2, casa: -5 },
  'priv_t7:carta': { saude: 2, casa: 4 },
  'priv_t8:mesa': { saude: 5, casa: 8 },
  'priv_t8:igreja': { saude: 3, casa: 4 },
  'priv_t8:gabinete': { saude: -6, casa: -4 },
  'priv_t9:jantar': { saude: 5, casa: 7 },
  'priv_t9:ministros': { saude: -2, casa: -2 },
  'priv_t9:trabalhar': { saude: -6, casa: -3 },
  'priv_t10:ferias': { saude: 1, casa: -2 },
  'priv_t10:adiar': { saude: -1, casa: 1 },
  'priv_t10:visitar': { saude: 4, casa: 7 },
  'priv_t11:mesa': { saude: 5, casa: 8 },
  'priv_t11:igreja': { saude: 3, casa: 4 },
  'priv_t11:gabinete': { saude: -6, casa: -4 },
  'priv_t12:visitar': { saude: 2, casa: 7 },
  'priv_t12:tratamento': { saude: 0, casa: 3 },
  'priv_t12:telefonar': { saude: -2, casa: -6 },
  'priv_t13:fundao': { saude: 4, casa: 6 },
  'priv_t13:cartas': { saude: 2, casa: 4 },
  'priv_t13:rotina': { saude: -2, casa: -3 },
  'priv_t14:mesa': { saude: 5, casa: 8 },
  'priv_t14:igreja': { saude: 3, casa: 4 },
  'priv_t14:gabinete': { saude: -6, casa: -4 },
  'priv_t15:jantar': { saude: 5, casa: 7 },
  'priv_t15:ministros': { saude: -2, casa: -2 },
  'priv_t15:trabalhar': { saude: -6, casa: -3 },
  'priv_t16:fundao': { saude: 4, casa: 7 },
  'priv_t16:descanso': { saude: 2, casa: 2 },
  'priv_t16:trabalho': { saude: -5, casa: -2 },
  'priv_t17:mesa': { saude: 5, casa: 8 },
  'priv_t17:igreja': { saude: 3, casa: 4 },
  'priv_t17:gabinete': { saude: -6, casa: -4 },
  'priv_t18:jantar': { saude: 5, casa: 7 },
  'priv_t18:ministros': { saude: -2, casa: -2 },
  'priv_t18:trabalhar': { saude: -6, casa: -3 },
  'priv_t19:ajudante': { saude: 0, casa: 5 },
  'priv_t19:descanso': { saude: 2, casa: 2 },
  'priv_t19:rotina': { saude: -1, casa: -5 },
  'priv_t20:bairros': { saude: 4, casa: 6 },
  'priv_t20:mesa': { saude: 5, casa: 8 },
  'priv_t20:gabinete': { saude: -6, casa: -4 },
  'priv_t21:jantar': { saude: 5, casa: 7 },
  'priv_t21:ministros': { saude: -2, casa: -2 },
  'priv_t21:trabalhar': { saude: -6, casa: -3 },
  'priv_t22:exame': { saude: 2, casa: 3 },
  'priv_t22:trabalhar': { saude: -5, casa: -2 },
  'priv_t22:tomas': { saude: 0, casa: 2 },
  'priv_t23:ficcao': { saude: 1, casa: 4 },
  'priv_t23:verdade': { saude: -2, casa: -1 },
  'priv_t23:silencio': { saude: 0, casa: 1 },
};

export interface PrivateStats {
  saude: number;
  casa: number;
  saudeLabel: string;
  casaLabel: string;
  saudeNote: string;
  casaNote: string;
}

function clampPct(n: number): number {
  return Math.max(0, Math.min(100, n));
}

export function privateStats(state: GameState): PrivateStats {
  let saude = PRIVATE_BASE.saude;
  let casa = PRIVATE_BASE.casa;
  for (let t = 0; t <= 23; t++) {
    const choice = state.flags[`priv_t${t}`];
    if (typeof choice !== 'string') continue;
    const d = PRIVATE_DELTAS[`priv_t${t}:${choice}`];
    if (d) {
      saude += d.saude;
      casa += d.casa;
    }
  }
  saude = clampPct(saude);
  casa = clampPct(casa);
  const saudeLabel = saude >= 70 ? 'Com vigor' : saude >= 50 ? 'Cansado' : saude >= 35 ? 'Debilitado' : 'Esgotado';
  const saudeNote =
    saude >= 70
      ? 'Dorme cinco horas e acorda inteiro. D. Emília diz que há anos não o via assim.'
      : saude >= 50
        ? 'O passo é o de sempre; o cansaço aparece nas mãos, ao fim da tarde.'
        : saude >= 35
          ? 'O Dr. Antero insiste em consultas semanais. Salazar ouve-o e não promete nada.'
          : 'O esgotamento já se nota nos despachos e na paciência. A casa inteira fala baixo.';
  const casaLabel = casa >= 68 ? 'Povoada' : casa >= 48 ? 'Aquecida' : casa >= 30 ? 'Silenciosa' : 'Vazia';
  const casaNote =
    casa >= 68
      ? 'Há vozes à mesa da cozinha e uma flor na jarra. A casa de São Bento parece menos um posto de trabalho e mais uma casa.'
      : casa >= 48
        ? 'D. Emília põe a mesa para mais do que um prato, por precaução. Às vezes acerta.'
        : casa >= 30
          ? 'D. Emília serve o jantar e retira-se sem ruído. A casa tem o tamanho exacto de um homem só.'
          : 'A casa está vazia mesmo quando há alguém. Só a luz do gabinete fica acesa até tarde.';
  return { saude, casa, saudeLabel, casaLabel, saudeNote, casaNote };
}

const PRIVATE_LABEL_EN: Record<string, string> = {
  'Com vigor': 'Vigorous',
  Cansado: 'Tired',
  Debilitado: 'Frail',
  Esgotado: 'Exhausted',
  Povoada: 'Full of life',
  Aquecida: 'Warm',
  Silenciosa: 'Silent',
  Vazia: 'Empty',
};

const PRIVATE_NOTE_EN: Record<string, string> = {
  'Dorme cinco horas e acorda inteiro. D. Emília diz que há anos não o via assim.':
    'He sleeps five hours and wakes refreshed. D. Emília says she has not seen him like this in years.',
  'O passo é o de sempre; o cansaço aparece nas mãos, ao fim da tarde.':
    'His pace is the same as ever; the tiredness shows in his hands by late afternoon.',
  'O Dr. Antero insiste em consultas semanais. Salazar ouve-o e não promete nada.':
    'Dr. Antero insists on weekly check-ups. Salazar listens to him but promises nothing.',
  'O esgotamento já se nota nos despachos e na paciência. A casa inteira fala baixo.':
    'The exhaustion is visible in the dispatches and in his patience. The whole house speaks softly.',
  'Há vozes à mesa da cozinha e uma flor na jarra. A casa de São Bento parece menos um posto de trabalho e mais uma casa.':
    'There are voices at the kitchen table and a flower in the vase. São Bento looks less like a work post and more like a home.',
  'D. Emília põe a mesa para mais do que um prato, por precaução. Às vezes acerta.':
    'D. Emília lays the table for more than one plate, as a precaution. Sometimes she is right.',
  'D. Emília serve o jantar e retira-se sem ruído. A casa tem o tamanho exacto de um homem só.':
    'D. Emília serves dinner and withdraws without a sound. The house is exactly the size of one man.',
  'A casa está vazia mesmo quando há alguém. Só a luz do gabinete fica acesa até tarde.':
    'The house is empty even when someone is there. Only the office light stays on late.',
};

/** Localize the finite labels and notes produced by privateStats without changing its numeric model. */
export function privateStatsInLang(stats: PrivateStats, lang: Lang): PrivateStats {
  if (lang === 'pt') return stats;
  return {
    ...stats,
    saudeLabel: PRIVATE_LABEL_EN[stats.saudeLabel] ?? stats.saudeLabel,
    casaLabel: PRIVATE_LABEL_EN[stats.casaLabel] ?? stats.casaLabel,
    saudeNote: PRIVATE_NOTE_EN[stats.saudeNote] ?? stats.saudeNote,
    casaNote: PRIVATE_NOTE_EN[stats.casaNote] ?? stats.casaNote,
  };
}

/** Whether any current PT private-stat field still lacks an EN entry. */
export function privateStatsNeedsFallback(stats: PrivateStats): boolean {
  return (
    !PRIVATE_LABEL_EN[stats.saudeLabel] ||
    !PRIVATE_LABEL_EN[stats.casaLabel] ||
    !PRIVATE_NOTE_EN[stats.saudeNote] ||
    !PRIVATE_NOTE_EN[stats.casaNote]
  );
}

export function privateEpilogue(state: GameState): string {
  const p = privateStats(state);
  const parts: string[] = [];
  const endingId = typeof state.endingId === 'string' ? state.endingId : null;
  const precEnding =
    endingId === 'democracia1976' ||
    endingId === 'republica-popular' ||
    endingId === 'ordem-conservadora' ||
    endingId === 'guerra-civil' ||
    endingId === 'presidencialismo-spinolista';
  const retrospective = state.turn >= 24 || precEnding || endingId === 'punho' || endingId === 'junta';
  if (retrospective) {
    if (p.casa >= 68) {
      parts.push('Antes de 1970, a casa de São Bento foi povoada: D. Emília punha a mesa para mais do que um lugar e o Dr. Antero já não precisava de se anunciar.');
    } else if (p.casa >= 48) {
      parts.push('Antes de 1970, a casa de São Bento foi aquecida sem ser ruidosa: havia sopa à mesa, uma flor na jarra e alguém que perguntava como corria o dia.');
    } else if (p.casa >= 30) {
      parts.push('Antes de 1970, a casa de São Bento foi silenciosa: D. Emília servia, arrumava e saía; o Dr. Antero telefonava, e Salazar agradecia e não marcava encontro.');
    } else {
      parts.push('Antes de 1970, a casa de São Bento foi vazia: a luz do gabinete ficava acesa até de madrugada e o jantar esfriava na mesa da cozinha.');
    }
    if (p.saude >= 70) {
      parts.push('Até 1968, Salazar manteve uma resistência que surpreendia quem o julgava acabado; depois do ataque de Setembro, nunca mais voltou a governar e morreu em São Bento a 27 de Julho de 1970.');
    } else if (p.saude >= 50) {
      parts.push('Chegou a 1968 cansado, mas de pé; o ataque de Setembro deixou-o incapacitado e morreu em São Bento a 27 de Julho de 1970.');
    } else if (p.saude >= 35) {
      parts.push('O cansaço pesava-lhe nos ombros e nos despachos; o Dr. Antero já não fingia que era apenas a idade. Depois do ataque de Setembro de 1968, Salazar não voltou a governar e morreu a 27 de Julho de 1970.');
    } else {
      parts.push('O esgotamento era visível nos últimos anos de Governo: os despachos atrasavam-se, as audiências encurtavam-se e havia dias em que o Presidente do Conselho ficava em casa. O ataque de Setembro de 1968 deixou-o incapacitado; morreu em São Bento a 27 de Julho de 1970.');
    }
  } else {
    if (p.casa >= 68) {
      parts.push('Em São Bento, a casa aprendeu a ser povoada: D. Emília põe a mesa para mais do que um lugar e o Dr. Antero já não precisa de se anunciar.');
    } else if (p.casa >= 48) {
      parts.push('Em São Bento, a casa é aquecida sem ser ruidosa: há sopa à mesa, uma flor na jarra e alguém que pergunta como correu o dia.');
    } else if (p.casa >= 30) {
      parts.push('Em São Bento, a casa é silenciosa: D. Emília serve, arruma e sai; o Dr. Antero telefona, e Salazar agradece e não marca encontro.');
    } else {
      parts.push('Em São Bento, a casa é vazia: a luz do gabinete fica acesa até de madrugada e o jantar esfria na mesa da cozinha.');
    }
    if (p.saude >= 70) {
      parts.push('Salazar mostra uma resistência que surpreende quem o julgava acabado.');
    } else if (p.saude >= 50) {
      parts.push('Salazar termina o ano cansado, mas de pé.');
    } else if (p.saude >= 35) {
      parts.push('O cansaço pesa-lhe nos ombros e nos despachos; o Dr. Antero já não finge que é apenas a idade.');
    } else {
      parts.push('O esgotamento é visível: os despachos atrasam-se, as audiências encurtam-se e há dias em que o Presidente do Conselho fica em casa.');
    }
  }
  if (state.flags.priv_t3 === 'semana') {
    parts.push('D. Helena voltou de Coimbra com a mãe salva e uma lealdade que não se aprende em regulamentos.');
  } else if (state.flags.priv_t3 === 'recusar') {
    parts.push(
      retrospective
        ? 'D. Helena continuou a escrever-lhe as cartas impecavelmente até 1968 — e sem uma palavra a mais.'
        : 'D. Helena continua a escrever-lhe as cartas impecavelmente — e sem uma palavra a mais.',
    );
  }
  if (state.flags.priv_t4 === 'despedida') {
    parts.push(
      retrospective
        ? 'Na gaveta de cima ficou um mapa das ruas de Lisboa, dobrado em quatro, que o Sr. Rebelo deixou na noite da despedida.'
        : 'Na gaveta de cima guarda-se um mapa das ruas de Lisboa, dobrado em quatro, que o Sr. Rebelo deixou na noite da despedida.',
    );
  } else if (state.flags.priv_t4 === 'substituir') {
    parts.push(
      retrospective
        ? 'O novo motorista foi pontual e não falou; o lugar do Sr. Rebelo à mesa da cozinha ficou vazio.'
        : 'O novo motorista é pontual e não fala; o lugar do Sr. Rebelo à mesa da cozinha continua vazio.',
    );
  }
  if (state.flags.priv_t5 === 'ceia') {
    parts.push('A última noite de 1962 foi passada à mesa da cozinha, com bacalhau, arroz doce e os sinos da cidade ao longe.');
  } else if (state.flags.priv_t5 === 'brinde') {
    parts.push('Na última noite de 1962, D. Helena e o Dr. Vasconcelos brindaram em São Bento como se fossem gente da casa — e, por uma hora, foram.');
  } else if (state.flags.priv_t5 === 'trabalhar') {
    parts.push('Na última noite de 1962, Salazar ficou no gabinete; uma fatia de arroz doce esfriou em cima dos papéis.');
  }
  if (state.flags.priv_t6 === 'jantar') {
    parts.push('No setenta e quatro.º aniversário, houve bolo de azeite e vinho do Dão à mesa da cozinha, e ninguém falou de guerra durante uma hora.');
  } else if (state.flags.priv_t6 === 'ministros' || state.flags.priv_t6 === 'trabalhar') {
    parts.push('No setenta e quatro.º aniversário, o bolo de azeite ficou na mesa da cozinha e o Presidente do Conselho passou o dia nos despachos.');
  }
  if (state.flags.priv_t7 === 'ouvir' || state.flags.priv_t7 === 'carta') {
    parts.push('O Dr. Antero continuou a dizer-lhe o que pensava, mesmo quando discordava — e Salazar continuou a ouvi-lo.');
  } else if (state.flags.priv_t7 === 'fechar') {
    parts.push('Depois da discussão de Agosto, o Dr. Antero passou a telefonar antes de aparecer.');
  }
  if (state.flags.priv_t8 === 'mesa') {
    parts.push('A noite de Natal de 1963 foi passada à mesa da cozinha, com a casa cheia e o Dr. Antero a contar histórias do Fundão.');
  } else if (state.flags.priv_t8 === 'igreja') {
    parts.push('Na missa do Galo de 1963, Salazar voltou a pé para São Bento, de colarinho levantado, ao lado do Dr. Antero.');
  } else if (state.flags.priv_t8 === 'gabinete') {
    parts.push('Na noite de Natal de 1963, a luz do gabinete ficou acesa até de madrugada; o jantar esfriou na mesa da cozinha.');
  }
  if (state.flags.priv_t9 === 'jantar') {
    parts.push('Nos setenta e cinco anos, voltou a haver bolo de azeite e vinho do Dão à mesa da cozinha.');
  } else if (state.flags.priv_t9 === 'ministros' || state.flags.priv_t9 === 'trabalhar') {
    parts.push('Nos setenta e cinco anos, o bolo de azeite ficou outra vez na mesa da cozinha, coberto por um pano.');
  }
  if (state.flags.priv_t10 === 'visitar') {
    parts.push('No Verão de 1964, Salazar levou D. Emília ao Ribatejo e almoçou com a família dela debaixo de uma parreira.');
  } else if (state.flags.priv_t10 === 'ferias') {
    parts.push('Na semana em que D. Emília foi ao Ribatejo, D. Helena levou-lhe sopa a São Bento todas as noites.');
  } else if (state.flags.priv_t10 === 'adiar') {
    parts.push('D. Emília adiou a viagem ao Ribatejo; a casa continuou arrumada e silenciosa como sempre.');
  }
  if (state.flags.priv_t11 === 'mesa' || state.flags.priv_t11 === 'igreja') {
    parts.push('O Natal de 1964 foi passado com o Dr. Antero à mesa ou a caminho da missa do Galo.');
  } else if (state.flags.priv_t11 === 'gabinete') {
    parts.push('Na noite de Natal de 1964, Salazar ficou no gabinete e o bacalhau esfriou na mesa da cozinha.');
  }
  if (state.flags.priv_t12 === 'visitar') {
    parts.push('Quando o Dr. Antero teve o ataque do coração, em Abril de 1965, Salazar foi ao Fundão visitá-lo — e ficou dois dias.');
  } else if (state.flags.priv_t12 === 'tratamento') {
    parts.push('Quando o Dr. Antero adoeceu, Salazar mandou o melhor médico de Lisboa ao Fundão e pagou o tratamento.');
  } else if (state.flags.priv_t12 === 'telefonar') {
    parts.push('Quando o Dr. Antero adoeceu, Salazar telefonou-lhe e voltou aos despachos; o telefone ficou poucos minutos.');
  }
  if (state.flags.priv_t13 === 'fundao') {
    parts.push('Em Agosto, passou dois dias à cabeceira do amigo no Fundão, a jogar às cartas e a ouvir histórias de Coimbra.');
  } else if (state.flags.priv_t13 === 'cartas') {
    parts.push('Em Agosto, escreveu ao Dr. Antero todas as semanas, com a letra miúda de sempre.');
  } else if (state.flags.priv_t13 === 'rotina') {
    parts.push('Em Agosto, a rotina de São Bento voltou a fechar-se sobre si própria; a cadeira do Dr. Antero ficou vazia.');
  }
  if (state.flags.priv_t14 === 'mesa') {
    parts.push('A última noite de 1965 foi passada à mesa da cozinha, com D. Emília e o Dr. Antero, sem telefones nem telegramas.');
  } else if (state.flags.priv_t14 === 'igreja') {
    parts.push('A última noite de 1965 foi passada na missa do Galo, com o Dr. Antero a seu lado e a cidade em silêncio.');
  } else if (state.flags.priv_t14 === 'gabinete') {
    parts.push('A última noite de 1965 foi passada no gabinete, com três telegramas de Moçambique em cima da mesa.');
  }
  if (state.flags.priv_t15 === 'jantar' || state.flags.priv_t18 === 'jantar' || state.flags.priv_t21 === 'jantar') {
    parts.push('Os anos de 1966, 1967 e 1968 começaram com bolo de azeite à mesa da cozinha, quando o bolo não ficou debaixo do pano.');
  } else if (state.flags.priv_t15 || state.flags.priv_t18 || state.flags.priv_t21) {
    parts.push('Os últimos aniversários em São Bento passaram-se entre cumprimentos de ministros e despachos, com o bolo a esfriar na cozinha.');
  }
  if (state.flags.priv_t16 === 'fundao') {
    parts.push('No Verão de 1966, passou uma semana no Fundão, em casa do Dr. Antero, a jogar às cartas e a dormir a sesta.');
  } else if (state.flags.priv_t16 === 'descanso') {
    parts.push('No Verão de 1966, ficou em São Bento a descansar entre dois maços de despachos.');
  } else if (state.flags.priv_t16 === 'trabalho') {
    parts.push('No Verão de 1966, não houve férias: o gabinete ficou aberto até tarde.');
  }
  if (state.flags.priv_t17 === 'mesa' || state.flags.priv_t17 === 'igreja') {
    parts.push('O Natal de 1966 foi passado em família, com D. Emília e o Dr. Antero.');
  } else if (state.flags.priv_t17 === 'gabinete') {
    parts.push('Na noite de Natal de 1966, a luz do gabinete ficou acesa até de madrugada.');
  }
  if (state.flags.priv_t19 === 'ajudante') {
    parts.push('Quando as mãos de D. Emília começaram a doer, contratou-se uma ajudante para a cozinha.');
  } else if (state.flags.priv_t19 === 'descanso') {
    parts.push('Quando as mãos de D. Emília começaram a doer, Salazar serviu-lhe o chá e disse-lhe que descansasse.');
  } else if (state.flags.priv_t19 === 'rotina') {
    parts.push('As mãos de D. Emília doíam e ninguém em São Bento parecia notar.');
  }
  if (state.flags.priv_t20 === 'bairros') {
    parts.push('No Natal de 1967, depois das cheias, Salazar visitou os bairros atingidos e ouviu nomes que não estavam nos relatórios.');
  } else if (state.flags.priv_t20 === 'mesa' || state.flags.priv_t20 === 'gabinete') {
    parts.push('No Natal de 1967, as cheias de Lisboa ficaram à porta de São Bento; dentro, a mesa era a de sempre.');
  }
  if (state.flags.priv_t22 === 'exame') {
    parts.push('Depois da queda no Estoril, deixou o Dr. Antero examiná-lo; o médico franziu a testa e marcou consultas.');
  } else if (state.flags.priv_t22 === 'trabalhar') {
    parts.push('Depois da queda no Estoril, continuou a despachar na varanda como se a cabeça não lhe doesse.');
  } else if (state.flags.priv_t22 === 'tomas') {
    parts.push('Depois da queda no Estoril, escreveu a Américo Tomás uma carta reservada que nunca mostrou a ninguém.');
  }
  if (state.flags.priv_t23 === 'ficcao') {
    parts.push('No fim de 1968, D. Emília continuava a ler-lhe em voz alta um jornal que já não dizia a verdade.');
  } else if (state.flags.priv_t23 === 'verdade') {
    parts.push('No fim de 1968, pediu que lhe lessem o jornal verdadeiro — e ouviu o nome do sucessor.');
  } else if (state.flags.priv_t23 === 'silencio') {
    parts.push('No fim de 1968, ficou em silêncio, de olhos abertos, enquanto D. Emília dobrava o jornal.');
  }
  if (retrospective) {
    parts.push(
      'Depois de 1970, a casa de São Bento passou a ser governada por outros. D. Emília ficou até à reforma e levou para o Ribatejo a receita do arroz doce; o Dr. Antero regressou ao Fundão e continuou a escrever cartas; D. Helena saiu do gabinete e seguiu a sua vida; o Sr. Rebelo guardou até ao fim a lembrança das ruas de Lisboa. Salazar morrera a 27 de Julho de 1970, sem nunca ter voltado a governar.',
    );
    if (precEnding || state.turn >= 30) {
      parts.push(
        'Em 1974, o 25 de Abril abriu as portas da casa; em 1976, o País já não tinha Presidente do Conselho nem São Bento como eles o conheceram.',
      );
    }
  }
  return parts.join(' ');
}

export const PRIVATE_SCENES: SceneDef[] = [
  {
    id: 'priv_t0',
    turn: 0,
    eyebrow: 'Residência de São Bento · Depois da meia-noite',
    dateLabel: 'Abril de 1961',
    title: 'A casa de São Bento',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1961. Passa da meia-noite quando o Presidente do Conselho recolhe à residência de São Bento. A casa é pequena para o cargo: poucas luzes acesas, o cheiro a cera e a sopa que ficou à espera.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        introEntryId: 'emilia',
        text: 'Vossa Excelência não jantou. Guardei a sopa no fogareiro e pus a toalha na mesa da cozinha, que é mais quente do que a sala. Se quiser, chamo o Dr. Antero — ele ligou duas vezes esta noite.',
      },
      {
        kind: 'narrator',
        text: 'Sobre a mesa do escritório esperam três maços de despachos. Ao lado, uma cadeira vazia e o retrato da mãe, que ele nunca mandou tirar da parede.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'cozinha',
        label: 'Jantar a sopa na cozinha, ouvindo D. Emília contar as novidades da rua.',
        effects: { flags: { priv_t0: 'cozinha' } },
        outcome:
          'D. Emília senta-se à frente, de mãos no colo, e fala das vizinhas, do padeiro, do neto que foi chamado para a tropa. Salazar ouve-a até ao fim sem interromper. Quando se levanta, leva consigo uma coisa rara: uma hora em que ninguém lhe pediu nada.',
      },
      {
        id: 'gabinete',
        label: 'Recolher-se ao gabinete e despachar os três maços até de madrugada.',
        effects: { flags: { priv_t0: 'gabinete' }, meters: { autoridade: 0.4 } },
        outcome:
          'A luz do gabinete fica acesa até às três da manhã. Os despachos saem assinados e sem uma dobra; às sete, o Presidente do Conselho já está de pé. D. Emília encontra a tigela da sopa intacta e não diz nada.',
      },
      {
        id: 'convidar',
        label: 'Mandar D. Emília chamar o Dr. Antero e jantar os dois à mesa da sala.',
        effects: { flags: { priv_t0: 'convidar' } },
        outcome:
          'O Dr. Antero chega de gabardina, com o estojo dos instrumentos que não usa desde os tempos de Coimbra. Comem sopa e queijo, falam de professores mortos e de alunos que enriqueceram. Durante uma hora ninguém menciona Angola.',
      },
    ],
  },
  {
    id: 'priv_t1',
    turn: 1,
    eyebrow: 'Residência de São Bento · Visita do médico',
    dateLabel: 'Maio de 1961',
    title: 'O café do Dr. Antero',
    blocks: [
      {
        kind: 'narrator',
        text: 'Maio de 1961. O Dr. Antero Guedes, médico e antigo companheiro de Coimbra, aparece a São Bento sem ser chamado, com o estojo de couro debaixo do braço. D. Emília deixa-o entrar antes de pedir licença.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        introEntryId: 'guedes',
        text: 'Vossa Excelência pode mandar-me embora, mas primeiro deixe-me ouvir esse coração. Tem sessenta e dois anos, não tem trinta. E não me venha dizer que a Pátria não pode esperar dez minutos.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t0 === 'cozinha',
        text: 'A mesa da cozinha tem agora duas xícaras, não uma. D. Emília guardou o hábito de pôr a toalha de linho às quintas-feiras.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t0 === 'gabinete',
        text: 'D. Emília conta ao médico, em voz baixa, que a luz do gabinete esteve acesa até às três. O Dr. Antero não faz comentários; abre o estojo.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t0 === 'convidar',
        text: 'O Dr. Antero repara que a cadeira da sala ficou desviada desde o jantar da semana anterior. Não comenta; pousa o chapéu em cima dela.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'caminhada',
        label: 'Aceitar o conselho: dar um passeio a pé com ele, ao amanhecer, pela Baixa.',
        effects: { flags: { priv_t1: 'caminhada' } },
        outcome:
          'Saem os dois às seis da manhã, de chapéu e casaco, como dois professores reformados. O Dr. Antero fala do mercado, das obras da igreja, do preço das laranjas. Salazar respira fundo ao chegar ao Terreiro do Paço. Um guarda reconhece-o e faz continência; ele devolve o cumprimento como se fosse a coisa mais natural do mundo.',
      },
      {
        id: 'trabalho',
        label: 'Voltar ao gabinete depois da consulta: há um despacho à espera.',
        effects: { flags: { priv_t1: 'trabalho' }, meters: { autoridade: 0.4 } },
        outcome:
          'A consulta dura seis minutos. O Dr. Antero guarda o estetoscópio devagar, como quem guarda uma objecção. À porta, diz a D. Emília: «Faça-lhe sopa, que é o único remédio que ele aceita.»',
      },
      {
        id: 'volta_carro',
        label: 'Pedir ao Sr. Rebelo que o leve, ao domingo, a uma volta até à periferia de Lisboa.',
        effects: { flags: { priv_t1: 'volta_carro' } },
        outcome:
          'No domingo seguinte, o automóvel sai de São Bento sem escolta. Nas hortas da periferia, homens e mulheres param o trabalho para ver passar o Presidente do Conselho. Salazar manda parar duas vezes: pergunta o preço dos couves e o nome de um rapaz que vai a Angola no próximo contingente.',
      },
    ],
  },
  {
    id: 'priv_t2',
    turn: 2,
    eyebrow: 'Residência de São Bento · O silêncio depois de Goa',
    dateLabel: 'Dezembro de 1961',
    title: 'A cadeira à mesa',
    blocks: [
      {
        kind: 'narrator',
        text: 'Dezembro de 1961. Depois de Goa, o Presidente do Conselho recolhe a casa mais cedo do que é seu costume. À mesa da sala há três pratos, mas D. Emília sabe que só um vai ser usado.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t1 === 'caminhada',
        text: 'Desde o passeio ao amanhecer, D. Emília passou a pôr uma jarra com uma flor do mercado na mesa. Ninguém o mandou; ninguém o proibiu.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Vossa Excelência não tem de dizer nada esta noite. O Dr. Antero está na cozinha a beber o café dele; se quiser, entra. Se não quiser, eu digo-lhe que o senhor já dorme.',
      },
      {
        kind: 'narrator',
        text: 'Goa perdeu-se em trinta e seis horas. Em Lisboa fala-se de traição, de vergonha, de um Governo velho. Em São Bento, a casa tem o tamanho exacto do silêncio de um homem.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'falar_goa',
        label: 'Mandar entrar o Dr. Antero e dizer, em voz alta, o que pensa da queda de Goa.',
        effects: { flags: { priv_t2: 'falar_goa' } },
        outcome:
          'O Dr. Antero ouve durante vinte minutos sem interromper. Quando Salazar se cala, diz apenas: «Ditadura nenhuma dura para sempre, António, mas esta noite a sua dor é verdadeira.» É a primeira vez em anos que alguém o trata pelo nome.',
      },
      {
        id: 'escrever',
        label: 'Ficar sozinho e escrever, até de manhã, o discurso em que explica Goa ao País.',
        effects: { flags: { priv_t2: 'escrever' }, meters: { autoridade: 0.5 } },
        outcome:
          'Enche quatro páginas de letra miúda e recta. Às cinco da manhã, D. Emília encontra-o com a pena na mão e os olhos vermelhos; leva-lhe uma malga de café quente e não faz perguntas.',
      },
      {
        id: 'passeio_noite',
        label: 'Chamar o Sr. Rebelo e pedir-lhe que conduza sem destino, pela cidade adormecida.',
        effects: { flags: { priv_t2: 'passeio_noite' } },
        outcome:
          'O automóvel sobe o Areeiro, contorna a Rotunda, desce até ao rio. Lisboa está escura e molhada. O Sr. Rebelo não pergunta para onde vai; aos vinte minutos, diz apenas: «Se quiser, senhor Presidente, ainda vamos a tempo de ver o nascer do sol.»',
      },
    ],
  },
  {
    id: 'priv_t3',
    turn: 3,
    eyebrow: 'Antecâmara do gabinete · Fim da tarde',
    dateLabel: 'Fevereiro de 1962',
    title: 'A carta de D. Helena',
    blocks: [
      {
        kind: 'narrator',
        text: 'Fevereiro de 1962. Ao fim da tarde, D. Helena de Sousa, secretária do Presidente do Conselho, pede licença para lhe falar. Traz uma carta na mão, já aberta, e os olhos com sinais de noites mal dormidas.',
      },
      {
        kind: 'speech',
        speaker: 'D. Helena de Sousa',
        role: 'Secretária do Presidente do Conselho',
        portrait: 'secretary',
        text: 'Senhor Presidente, a minha mãe adoeceu em Coimbra e o médico diz que é coisa séria. Pedia-lhe uma semana — talvez duas. Deixei tudo em ordem no arquivo e D. Emília ofereceu-se para me substituir ao telefone.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t0 === 'cozinha' || s.flags.priv_t0 === 'convidar',
        text: 'D. Helena sabe que a resposta pode não depender apenas das leis do Serviço. Já o viu à mesa da cozinha e sabe que há um homem por baixo do Presidente.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'semana',
        label: 'Conceder-lhe as duas semanas e mandar o automóvel levá-la à estação.',
        effects: { flags: { priv_t3: 'semana' } },
        outcome:
          'D. Helena parte para Coimbra na carruagem da noite, com uma cesta de fruta que D. Emília preparou sem lhe pedir. Escreve três dias depois: a mãe passou a crise. Na carta, acrescenta uma frase fora do protocolo: «O senhor Presidente foi muito humano comigo.»',
      },
      {
        id: 'dias',
        label: 'Conceder-lhe três dias e pedir-lhe que volte com a mãe tratada.',
        effects: { flags: { priv_t3: 'dias' } },
        outcome:
          'D. Helena volta ao quinto dia, pálida mas serena, e retoma os dossiers sem uma queixa. A mãe ficou a convalescer em casa de uma tia. D. Emília comenta, ao servir o chá, que nem todos os patrões sabem contar até três.',
      },
      {
        id: 'recusar',
        label: 'Recusar: há assuntos urgentes e a secretária é insubstituível.',
        effects: { flags: { priv_t3: 'recusar' }, meters: { autoridade: 0.3 } },
        outcome:
          'D. Helena agradece, fecha a carta e volta ao seu lugar. Trabalha até tarde, como sempre. Durante semanas, as cartas que lhe entrega vêm impecavelmente escritas — e sem uma única palavra a mais.',
      },
    ],
  },
  {
    id: 'priv_t4',
    turn: 4,
    eyebrow: 'Pátio de São Bento · O automóvel parado',
    dateLabel: 'Agosto de 1962',
    title: 'O último serviço do Sr. Rebelo',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1962. O Sr. Joaquim Rebelo, motorista do Presidente do Conselho há quase trinta anos, estaciona o automóvel à porta de São Bento e, contra o seu costume, não sai logo para abrir a porta.',
      },
      {
        kind: 'speech',
        speaker: 'Sr. Joaquim Rebelo',
        role: 'Motorista do Presidente do Conselho',
        portrait: 'rebelo',
        text: 'Senhor Presidente, fiz as contas esta semana. Tenho cinquenta e oito anos e as mãos já não são as de antigamente. Pedia-lhe para passar o volante a outro e ir para a minha terra, em Vila Franca. Não é doença, nem queixa: é a idade.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t2 === 'passeio_noite',
        text: 'Desde a noite em que conduziram sem destino depois de Goa, o Sr. Rebelo guarda o mapa das ruas de Lisboa debaixo do tapete do carro. Mostra-o agora, dobrado em quatro, como quem devolve uma coisa emprestada.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'despedida',
        label: 'Aceitar o pedido e oferecer-lhe um jantar de despedida com D. Emília e o Dr. Antero.',
        effects: { flags: { priv_t4: 'despedida' } },
        outcome:
          'Na noite da despedida, a mesa da cozinha tem quatro lugares. O Sr. Rebelo conta histórias de viagens que nunca contara e o Dr. Antero ri até tossir. Ao partir, o motorista deixa em cima da mesa um mapa das ruas de Lisboa, dobrado em quatro. Salazar guarda-o na gaveta de cima.',
      },
      {
        id: 'substituir',
        label: 'Agradecer-lhe os serviços e mandar chamar o substituto ainda esta semana.',
        effects: { flags: { priv_t4: 'substituir' } },
        outcome:
          'O Sr. Rebelo entrega as chaves na segunda-feira e parte para Vila Franca sem cerimónia. O substituto é pontual, discreto e não fala. D. Emília diz que a casa está mais silenciosa desde que o Sr. Rebelo se foi embora.',
      },
      {
        id: 'poucos_anos',
        label: 'Pedir-lhe que fique mais dois anos e escolha ele próprio o aprendiz.',
        effects: { flags: { priv_t4: 'poucos_anos' } },
        outcome:
          'O Sr. Rebelo aceita, com a condição de escolher o rapaz que lhe limpa o carro aos domingos. Durante semanas, os dois andam por Lisboa de ponta a ponta, o velho a ensinar as ruas novas ao moço.',
      },
    ],
  },
  {
    id: 'priv_t5',
    turn: 5,
    eyebrow: 'Residência de São Bento · Última noite do ano',
    dateLabel: 'Dezembro de 1962',
    title: 'A última ceia do ano',
    blocks: [
      {
        kind: 'narrator',
        text: 'Dezembro de 1962. Chegou o último dia do ano. Na cidade há sinos e fogo de artifício; em São Bento, D. Emília pôs a mesa da cozinha com a toalha boa e perguntou se era para quatro ou para um.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t4 === 'despedida',
        text: 'O lugar do Sr. Rebelo está ocupado pelo Dr. Antero, que veio de propósito do Fundão e trouxe uma garrafa de vinho do Dão.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t4 === 'substituir',
        text: 'O lugar do Sr. Rebelo ficou vazio. D. Emília pôs nele uma vela acesa, «para o ano que vem», disse, e não explicou mais.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Vossa Excelência faz anos em abril, mas hoje é o ano que acaba. Se quiser, sirvo a ceia; se não quiser, guardo tudo e aqueço amanhã.',
      },
      {
        kind: 'narrator',
        text: 'Lá fora, o País prepara outro ano de guerra. Aqui dentro, a casa tem o tamanho de uma mesa e três pessoas.',
      },
    ],
    daysLater: 'Na manhã de Ano Novo',
    choices: [
      {
        id: 'ceia',
        label: 'Cear com a casa toda e ficar à mesa depois da meia-noite.',
        effects: { flags: { priv_t5: 'ceia' } },
        outcome:
          'Comem bacalhau, arroz doce e queijo da serra. À meia-noite, D. Emília abre a janela para ouvir os sinos; o Dr. Antero propõe um brinde em voz baixa — «ao ano que acaba, António» — e ninguém se atreve a estragá-lo com política.',
      },
      {
        id: 'trabalhar',
        label: 'Cear depressa e voltar ao gabinete: o novo ano começa com o Orçamento.',
        effects: { flags: { priv_t5: 'trabalhar' }, meters: { autoridade: 0.5 } },
        outcome:
          'Salazar come uma tigela de sopa e fecha-se no gabinete. Às onze e meia, D. Emília bate à porta com uma fatia de arroz doce num prato, deixa-a em cima dos papéis e sai sem dizer palavra.',
      },
      {
        id: 'brinde',
        label: 'Convidar também D. Helena e o Dr. Vasconcelos para um brinde rápido de Ano Novo.',
        effects: { flags: { priv_t5: 'brinde' } },
        outcome:
          'A secretária e o chefe de gabinete chegam às onze e meia, cheios de cerimónia, e saem à meia-noite e um quarto a rir de uma anedota que D. Emília contou. Salazar despede-se de todos à porta, como fazia o professor depois da aula.',
      },
    ],
  },
  {
    id: 'priv_t6',
    turn: 6,
    eyebrow: 'Residência de São Bento · Setenta e quatro anos',
    dateLabel: 'Abril de 1963',
    title: 'Os setenta e quatro anos',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1963. O Presidente do Conselho faz setenta e quatro anos. D. Emília pôs na mesa da cozinha um bolo de azeite com amêndoas e o Dr. Antero apareceu com uma garrafa de vinho do Dão, sem ser convidado.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Vossa Excelência faz hoje setenta e quatro anos e ainda pensa que o País não anda sem ele. Deixe-me dizer-lhe uma coisa de médico: o País anda, mas o coração é que não perdoa. Coma o bolo e não fale de Angola esta noite.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, os ministros já mandaram os cartões para cima da mesa do gabinete. Se quiser, sirvo o jantar primeiro e o senhor recebe-os depois. Ou não recebe ninguém: também é um direito.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'jantar',
        label: 'Jantar com os dois à mesa da cozinha, sem telefones nem despachos.',
        effects: { flags: { priv_t6: 'jantar' } },
        outcome:
          'Comem sopa de feijão, bolo de azeite e queijo. O Dr. Antero conta histórias de Coimbra que Salazar já ouviu vinte vezes e ouve como se fossem novas. Às dez e meia, D. Emília apaga a luz da cozinha e ninguém fala de Angola.',
      },
      {
        id: 'ministros',
        label: 'Receber os cumprimentos dos ministros e voltar aos despachos antes do almoço.',
        effects: { flags: { priv_t6: 'ministros' }, meters: { autoridade: 0.4 } },
        outcome:
          'Os ministros passam pelo gabinete em fila, apertam a mão e deixam frases curtas. O bolo de azeite fica na mesa da cozinha entre duas pilhas de despachos. Ao fim da tarde, D. Emília encontra-o intacto e cobre-o com um pano.',
      },
      {
        id: 'trabalhar',
        label: 'Trabalhar até tarde: o Orçamento não espera por aniversários.',
        effects: { flags: { priv_t6: 'trabalhar' }, meters: { autoridade: 0.4 } },
        outcome:
          'A luz do gabinete fica acesa até à uma da manhã. O Dr. Antero volta para o Fundão sem ter comido o bolo; D. Emília guarda-lhe uma fatia numa caixa de lata, para o ano.',
      },
    ],
  },
  {
    id: 'priv_t7',
    turn: 7,
    eyebrow: 'Residência de São Bento · A discussão na sala',
    dateLabel: 'Agosto de 1963',
    title: 'A discussão na sala',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1963. A declaração do dia 12 ainda está nos jornais quando o Dr. Antero aparece a São Bento com um recorte no bolso do casaco. D. Emília serve o café e fica na porta.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t6 === 'jantar',
        text: 'Desde o jantar de aniversário, o Dr. Antero deixou de esperar convite para entrar.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Vossa Excelência disse que o povo se podia pronunciar em acto solene e público. Se falava a sério, óptimo. Se era para inglês ver, pior — porque há gente que acreditou. E os homens que acreditam são os que depois se cansam.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'ouvir',
        label: 'Ouvir o Dr. Antero até ao fim, mesmo quando ele discorda.',
        effects: { flags: { priv_t7: 'ouvir' } },
        outcome:
          'Salazar deixa-o falar durante vinte minutos sem o interromper. Quando o médico se cala, diz apenas: «Tem razão em uma coisa: o povo não é um decálogo.» O Dr. Antero guarda o recorte no bolso e serve-se de mais café.',
      },
      {
        id: 'fechar',
        label: 'Responder que a política não se discute à mesa.',
        effects: { flags: { priv_t7: 'fechar' }, meters: { autoridade: 0.3 } },
        outcome:
          'A resposta é seca e definitiva. O Dr. Antero dobra o recorte, levanta-se e despede-se com uma vénia exagerada. À porta, diz a D. Emília: «Quando ele quiser um médico, já sabe onde estou.»',
      },
      {
        id: 'carta',
        label: 'Escrever-lhe uma carta à mão no dia seguinte.',
        effects: { flags: { priv_t7: 'carta' } },
        outcome:
          'Na manhã seguinte, D. Emília leva ao correio um envelope com a letra miúda do Presidente do Conselho. O Dr. Antero responde por postal, duas linhas: «Recebida. Venho almoçar no domingo. Levo o vinho.»',
      },
    ],
  },
  {
    id: 'priv_t8',
    turn: 8,
    eyebrow: 'Residência de São Bento · Noite de Natal de 1963',
    dateLabel: 'Dezembro de 1963',
    title: 'O Natal de 1963',
    blocks: [
      {
        kind: 'narrator',
        text: '24 de Dezembro de 1963. Lisboa enfeita-se para o Natal. Em São Bento, D. Emília pôs a toalha boa na mesa da cozinha e o Dr. Antero chegou ao fim da tarde com um saco de castanhas.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t7 === 'fechar',
        text: 'Desde a discussão de Agosto, o Dr. Antero tinha telefonado antes de aparecer. Esta noite não telefonou — bateu à porta como antigamente.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Vossa Excelência faz anos em Abril, mas hoje é a noite mais comprida do ano. Assar as castanhas leva meia hora; a missa do Galo é à meia-noite. Escolha o senhor o que lhe faz bem.',
      },
    ],
    daysLater: 'Na manhã de Natal',
    choices: [
      {
        id: 'mesa',
        label: 'Sentar-se à mesa da cozinha e deixar que falem eles.',
        effects: { flags: { priv_t8: 'mesa' } },
        outcome:
          'Comem bacalhau, castanhas e arroz doce. O Dr. Antero conta histórias do Fundão e D. Emília ri até lhe doerem as costas. Salazar ouve mais do que fala; quando dá por si, passou da meia-noite e ninguém lhe lembrou os despachos.',
      },
      {
        id: 'igreja',
        label: 'Ir à missa do Galo com o Dr. Antero e voltar a pé para casa.',
        effects: { flags: { priv_t8: 'igreja' } },
        outcome:
          'Os dois sobem a pé até São Bento, de colarinho levantado contra o frio. Na rua, poucos os reconhecem; os que reconhecem param e fazem continência. Salazar devolve o cumprimento e pergunta ao Dr. Antero se ainda se lembra do latim do primeiro ano.',
      },
      {
        id: 'gabinete',
        label: 'Cear depressa e fechar-se no gabinete: os telegramas não esperam pelo Natal.',
        effects: { flags: { priv_t8: 'gabinete' }, meters: { autoridade: 0.5 } },
        outcome:
          'A luz do gabinete fica acesa até de madrugada. Sobre a mesa, três telegramas de Bissau e um relatório de Angola. D. Emília deixa-lhe um prato tapado à porta; quando o levanta, às duas da manhã, o bacalhau está frio.',
      },
    ],
  },
  {
    id: 'priv_t9',
    turn: 9,
    eyebrow: 'Residência de São Bento · Setenta e cinco anos',
    dateLabel: 'Abril de 1964',
    title: 'Os setenta e cinco anos',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1964. O Presidente do Conselho faz setenta e cinco anos. D. Emília pôs na mesa da cozinha um bolo de azeite e o Dr. Antero chegou do Fundão com uma garrafa de vinho do Dão e uma história nova sobre Coimbra.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Setenta e cinco anos, e Vossa Excelência ainda quer governar o mundo sozinho. Deixe-me dizer-lhe uma coisa: o mundo não se governa sozinho, mas também não se deixa. Coma o bolo e durma oito horas esta noite.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, os cartões dos ministros já estão no gabinete. A mesa da cozinha está posta para três. Diga o senhor o que prefere.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'jantar',
        label: 'Jantar com os dois à mesa da cozinha, sem telefones nem despachos.',
        effects: { flags: { priv_t9: 'jantar' } },
        outcome:
          'Comem sopa, bolo de azeite e queijo. O Dr. Antero conta a história nova e D. Emília ri como há muito não se ouvia em São Bento. Às onze horas, ninguém fala de guerra nem de Ministério.',
      },
      {
        id: 'ministros',
        label: 'Receber os cumprimentos dos ministros e voltar aos despachos.',
        effects: { flags: { priv_t9: 'ministros' }, meters: { autoridade: 0.4 } },
        outcome:
          'Os ministros passam pelo gabinete em fila; o Dr. Antero espera na cozinha com D. Emília, e às cinco da tarde desiste e volta para o Fundão. O bolo fica intacto debaixo de um pano.',
      },
      {
        id: 'trabalhar',
        label: 'Trabalhar até tarde: há três frentes e um Orçamento para fechar.',
        effects: { flags: { priv_t9: 'trabalhar' }, meters: { autoridade: 0.4 } },
        outcome:
          'A luz do gabinete fica acesa até à uma da manhã. D. Emília guarda uma fatia de bolo numa caixa de lata e escreve no papel: «para amanhã». Amanhã não é comido.',
      },
    ],
  },
  {
    id: 'priv_t10',
    turn: 10,
    eyebrow: 'Residência de São Bento · A semana sem D. Emília',
    dateLabel: 'Agosto de 1964',
    title: 'A semana sem D. Emília',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1964. D. Emília pede licença para passar uma semana no Ribatejo, na terra, com a irmã doente. Faz anos que não falta a São Bento; diz que a sobrinha a substitui, e que D. Helena se ofereceu para levar as refeições.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, é só uma semana. A sobrinha sabe onde está tudo e D. Helena fica de olho. Se o senhor preferir que eu não vá, eu não vou — mas a minha irmã já tem oitenta anos.',
      },
      {
        kind: 'narrator',
        text: 'A casa de São Bento fica de repente maior sem D. Emília: os corredores compridos, a cozinha silenciosa, a mesa posta para um só prato.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'ferias',
        label: 'Dar-lhe a semana e ficar em São Bento com D. Helena a levar as refeições.',
        effects: { flags: { priv_t10: 'ferias' } },
        outcome:
          'D. Emília parte para o Ribatejo com uma cesta de fruta. Na semana seguinte, D. Helena traz a sopa todas as noites às oito e meia, sempre com uma pergunta sobre o arquivo para não deixar o silêncio entrar. D. Emília volta com um ramo de alecrim e cheiro a terra.',
      },
      {
        id: 'adiar',
        label: 'Pedir-lhe que adie a viagem para o Outono.',
        effects: { flags: { priv_t10: 'adiar' } },
        outcome:
          'D. Emília acena e volta para a cozinha. Escreve à irmã que só vai quando for possível; a casa continua arrumada, quente e muda. Durante semanas, ninguém em São Bento fala da irmã doente — nem ela.',
      },
      {
        id: 'visitar',
        label: 'Levar D. Emília de automóvel ao Ribatejo e almoçar com a família dela.',
        effects: { flags: { priv_t10: 'visitar' } },
        outcome:
          'O automóvel sai de São Bento numa manhã de Agosto, sem escolta e sem imprensa. Na casa da irmã de D. Emília há uma parreira, cabrito assado e crianças que não acreditam em quem está à mesa. Salazar come duas vezes e à tarde joga às cartas com o cunhado.',
      },
    ],
  },
  {
    id: 'priv_t11',
    turn: 11,
    eyebrow: 'Residência de São Bento · Noite de Natal de 1964',
    dateLabel: 'Dezembro de 1964',
    title: 'O Natal de 1964',
    blocks: [
      {
        kind: 'narrator',
        text: '24 de Dezembro de 1964. Três frentes de guerra, um Ultramar cansado e um País que emigra. Em São Bento, D. Emília pôs a toalha boa na mesa da cozinha e o Dr. Antero chegou ao fim da tarde com um saco de castanhas e uma garrafa de vinho do Dão.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t10 === 'visitar',
        text: 'A família de D. Emília mandou um cabaz de Natal com queijo, chouriço e um bolo caseiro. A cozinha cheira a casa de gente.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Vossa Excelência faz anos em Abril, mas hoje é a noite mais comprida do ano. As castanhas levam meia hora; a missa é à meia-noite. E a guerra pode esperar por uma consoada, que já esperou por mais.',
      },
    ],
    daysLater: 'Na manhã de Natal',
    choices: [
      {
        id: 'mesa',
        label: 'Sentar-se à mesa da cozinha e deixar que falem eles.',
        effects: { flags: { priv_t11: 'mesa' } },
        outcome:
          'Comem bacalhau, castanhas e arroz doce. O Dr. Antero conta histórias do Fundão e D. Emília ri até lhe doerem as costas. Salazar ouve mais do que fala; quando dá por si, passou da meia-noite e ninguém lhe lembrou os telegramas.',
      },
      {
        id: 'igreja',
        label: 'Ir à missa do Galo com o Dr. Antero e voltar a pé para casa.',
        effects: { flags: { priv_t11: 'igreja' } },
        outcome:
          'Os dois sobem a pé até São Bento, de colarinho levantado contra o frio. Na rua, poucos os reconhecem; os que reconhecem param e fazem continência. Salazar pergunta ao Dr. Antero se ainda se lembra do latim do primeiro ano.',
      },
      {
        id: 'gabinete',
        label: 'Cear depressa e fechar-se no gabinete: há relatórios de três teatros.',
        effects: { flags: { priv_t11: 'gabinete' }, meters: { autoridade: 0.5 } },
        outcome:
          'A luz do gabinete fica acesa até de madrugada. Sobre a mesa, relatórios de Angola, da Guiné e de Moçambique. D. Emília deixa-lhe um prato tapado à porta; quando o levanta, às duas da manhã, o bacalhau está frio.',
      },
    ],
  },
  {
    id: 'priv_t12',
    turn: 12,
    eyebrow: 'Residência de São Bento · Abril de 1965',
    dateLabel: 'Abril de 1965',
    title: 'O coração do Dr. Antero',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1965. D. Emília entra no gabinete com um telegrama do Fundão: o Dr. Antero sofreu um ataque do coração e está acamado em casa, aos cuidados do médico da vila.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, o Dr. Antero tem setenta e três anos e mora longe dos médicos de Lisboa. A irmã dele pede-me que lhe diga. Eu fiz o meu ofício: disse-lhe.',
      },
      {
        kind: 'narrator',
        text: 'O Dr. Antero é dos poucos que lhe falam pelo nome e sem cerimónia. À distância de um telegrama, a amizade fica reduzida a uma decisão: ir, mandar, ou telefonar.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'visitar',
        label: 'Ir ao Fundão, de automóvel, visitá-lo.',
        effects: { flags: { priv_t12: 'visitar' } },
        outcome:
          'O automóvel faz a estrada do Fundão numa manhã de Abril. O Dr. Antero está na cama, mais magro, com a mão fria; ao ver Salazar à porta, tenta endireitar-se e ralha com ele por causa das curvas. Ficam duas horas à conversa. Na despedida, o médico diz: «Volte para Lisboa, António. E coma.»',
      },
      {
        id: 'tratamento',
        label: 'Mandar o melhor médico de Lisboa ao Fundão e pagar o tratamento.',
        effects: { flags: { priv_t12: 'tratamento' } },
        outcome:
          'Um médico de Lisboa segue no primeiro comboio para o Fundão, com instruções para não poupar despesas. O Dr. Antero recupera devagar e manda dizer que agradece — e que não era preciso tanto aparato por um coração velho.',
      },
      {
        id: 'telefonar',
        label: 'Telefonar-lhe e continuar a trabalhar: há três frentes e o Governo.',
        effects: { flags: { priv_t12: 'telefonar' }, meters: { autoridade: 0.3 } },
        outcome:
          'A chamada dura três minutos. A voz do Dr. Antero está fraca; ele pergunta pelos despachos e manda-o trabalhar. Quando desliga, Salazar fica um momento com a mão no auscultador — e depois volta à mesa. As cartas para o Fundão passam a ser escritas por D. Emília.',
      },
    ],
  },
  {
    id: 'priv_t13',
    turn: 13,
    eyebrow: 'Residência de São Bento · Agosto de 1965',
    dateLabel: 'Agosto de 1965',
    title: 'A cadeira vazia',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1965. O Dr. Antero ainda não pode viajar e a mesa da cozinha de São Bento tem uma cadeira vazia. D. Emília põe o prato dele por hábito e depois tira-o, sem dizer nada.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t12 === 'visitar',
        text: 'Desde a visita ao Fundão, chega uma carta do médico todas as semanas. A letra treme um pouco, mas as opiniões continuam firmes.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, o Dr. Antero escreveu a perguntar se o senhor ainda se lembra de jogar às cartas. Eu não sei o que lhe hei-de responder. O senhor é que sabe.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'fundao',
        label: 'Passar dois dias no Fundão, à cabeceira do amigo.',
        effects: { flags: { priv_t13: 'fundao' } },
        outcome:
          'Salazar chega ao Fundão numa tarde quente e fica dois dias. Jogam às cartas, discutem Coimbra e o preço das coisas, e o Dr. Antero conta-lhe como era a vida de estudante em 1910. Na despedida, o médico acompanha-o até ao portão, de bengala, e não diz nada.',
      },
      {
        id: 'cartas',
        label: 'Escrever-lhe todas as semanas, com a letra de sempre.',
        effects: { flags: { priv_t13: 'cartas' } },
        outcome:
          'Todas as semanas, D. Emília leva ao correio um envelope com a letra miúda do Presidente do Conselho. O Dr. Antero responde por postal, duas ou três linhas: «Recebida. Estou melhor. Não trabalhe tanto.»',
      },
      {
        id: 'rotina',
        label: 'Voltar à rotina de sempre: os despachos não esperam por amigos.',
        effects: { flags: { priv_t13: 'rotina' }, meters: { autoridade: 0.3 } },
        outcome:
          'A cadeira continua vazia à mesa da cozinha. D. Emília deixa de pôr o prato. Em São Bento, a rotina fecha-se sobre si própria, arrumada e silenciosa; ao fim de um mês, já ninguém fala do Dr. Antero em voz alta.',
      },
    ],
  },
  {
    id: 'priv_t14',
    turn: 14,
    eyebrow: 'Residência de São Bento · Noite de Natal de 1965',
    dateLabel: 'Dezembro de 1965',
    title: 'O Natal de 1965',
    blocks: [
      {
        kind: 'narrator',
        text: '24 de Dezembro de 1965. O ano fecha com três guerras, uma Rodésia independente e um País cada vez mais só. Em São Bento, D. Emília pôs a toalha boa na mesa da cozinha e o Dr. Antero, ainda de bengala, chegou do Fundão com um saco de castanhas.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.priv_t13 === 'rotina',
        text: 'Desde Agosto que o Dr. Antero não vinha a São Bento. Esta noite bateu à porta sem telefonar, como nos velhos tempos.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Vossa Excelência faz anos em Abril, mas hoje é a noite mais comprida do ano. Já tenho setenta e três anos e uma bengala; o senhor tem setenta e seis e três guerras. Assemos as castanhas e não falemos de política.',
      },
    ],
    daysLater: 'Na manhã de Natal',
    choices: [
      {
        id: 'mesa',
        label: 'Sentar-se à mesa da cozinha e deixar que falem eles.',
        effects: { flags: { priv_t14: 'mesa' } },
        outcome:
          'Comem bacalhau, castanhas e arroz doce. O Dr. Antero conta histórias do Fundão e D. Emília ri até lhe doerem as costas. Salazar ouve mais do que fala; quando dá por si, passou da meia-noite e ninguém lhe lembrou os telegramas.',
      },
      {
        id: 'igreja',
        label: 'Ir à missa do Galo com o Dr. Antero e voltar a pé para casa.',
        effects: { flags: { priv_t14: 'igreja' } },
        outcome:
          'Os dois sobem a pé até São Bento, o médico apoiado na bengala e no braço do amigo, de colarinho levantado contra o frio. Na rua, os que os reconhecem param e fazem continência. Salazar devolve o cumprimento e pergunta ao Dr. Antero se ainda se lembra do latim do primeiro ano.',
      },
      {
        id: 'gabinete',
        label: 'Cear depressa e fechar-se no gabinete: os telegramas não esperam pelo Natal.',
        effects: { flags: { priv_t14: 'gabinete' }, meters: { autoridade: 0.5 } },
        outcome:
          'A luz do gabinete fica acesa até de madrugada. Sobre a mesa, três telegramas de Moçambique e um relatório da Guiné. D. Emília deixa-lhe um prato tapado à porta; quando o levanta, às duas da manhã, o bacalhau está frio.',
      },
    ],
  },
  {
    id: 'priv_t15',
    turn: 15,
    eyebrow: 'Residência de São Bento · Setenta e sete anos',
    dateLabel: 'Abril de 1966',
    title: 'Os setenta e sete anos',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1966. O Presidente do Conselho faz setenta e sete anos. D. Emília pôs na mesa da cozinha um bolo de azeite e o Dr. Antero veio do Fundão com uma garrafa de vinho do Dão e uma história nova.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Setenta e sete anos e três frentes de guerra. Vossa Excelência não se cansa, mas o corpo cansa-se por si. Coma o bolo e durma oito horas esta noite; a guerra amanhã ainda lá está.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'jantar',
        label: 'Jantar com os dois à mesa da cozinha, sem telefones nem despachos.',
        effects: { flags: { priv_t15: 'jantar' } },
        outcome:
          'Comem sopa, bolo de azeite e queijo. O Dr. Antero conta a história nova e D. Emília ri. Às onze horas, ninguém em São Bento fala de guerra.',
      },
      {
        id: 'ministros',
        label: 'Receber os cumprimentos dos ministros e voltar aos despachos.',
        effects: { flags: { priv_t15: 'ministros' }, meters: { autoridade: 0.4 } },
        outcome:
          'Os ministros passam pelo gabinete em fila; o Dr. Antero espera na cozinha e às cinco da tarde desiste e volta para o Fundão. O bolo fica debaixo de um pano.',
      },
      {
        id: 'trabalhar',
        label: 'Trabalhar até tarde: há três frentes e um Orçamento para fechar.',
        effects: { flags: { priv_t15: 'trabalhar' }, meters: { autoridade: 0.4 } },
        outcome:
          'A luz do gabinete fica acesa até à uma da manhã. D. Emília guarda uma fatia de bolo numa caixa de lata e escreve no papel: «para amanhã».',
      },
    ],
  },
  {
    id: 'priv_t16',
    turn: 16,
    eyebrow: 'Residência de São Bento · Agosto de 1966',
    dateLabel: 'Agosto de 1966',
    title: 'Uma semana no Fundão',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1966. O Dr. Antero insiste: uma semana no Fundão, longe de telegramas, faz-lhe melhor do que todos os remédios. D. Emília já preparou a mala e avisou o gabinete.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, o carro está à porta e a mala está feita. Se ficar, eu desfaço a mala; mas depois não se queixe quando o Dr. Antero lhe ralhar.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'fundao',
        label: 'Ir para o Fundão uma semana, em casa do Dr. Antero.',
        effects: { flags: { priv_t16: 'fundao' } },
        outcome:
          'Salazar passa uma semana na casa do médico, a jogar às cartas, a dormir a sesta e a ouvir histórias de Coimbra. A serra é fresca; o telefone toca uma vez por dia e D. Emília filtra as chamadas.',
      },
      {
        id: 'descanso',
        label: 'Ficar em São Bento, mas descansar entre dois maços de despachos.',
        effects: { flags: { priv_t16: 'descanso' } },
        outcome:
          'Salazar fica em São Bento, lê menos e dorme mais. O Dr. Antero telefona todas as noites; D. Emília responde por ele: «Hoje o senhor Presidente está bem, obrigada.»',
      },
      {
        id: 'trabalho',
        label: 'Não há férias: o gabinete fica aberto todo o Verão.',
        effects: { flags: { priv_t16: 'trabalho' }, meters: { autoridade: 0.4 } },
        outcome:
          'O gabinete fica aberto todo o Verão. O Dr. Antero vai sozinho para o Fundão e manda um postal a dizer que a serra está boa e o amigo, teimoso.',
      },
    ],
  },
  {
    id: 'priv_t17',
    turn: 17,
    eyebrow: 'Residência de São Bento · Natal de 1966',
    dateLabel: 'Dezembro de 1966',
    title: 'O Natal de 1966',
    blocks: [
      {
        kind: 'narrator',
        text: '24 de Dezembro de 1966. A guerra entra no sexto Inverno. Em São Bento, D. Emília pôs a toalha boa na mesa da cozinha e o Dr. Antero chegou do Fundão com castanhas e vinho do Dão.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Vossa Excelência faz anos em Abril, mas hoje é a noite mais comprida do ano. Assemos as castanhas e não falemos de política.',
      },
    ],
    daysLater: 'Na manhã de Natal',
    choices: [
      {
        id: 'mesa',
        label: 'Sentar-se à mesa da cozinha e deixar que falem eles.',
        effects: { flags: { priv_t17: 'mesa' } },
        outcome:
          'Comem bacalhau, castanhas e arroz doce. O Dr. Antero conta histórias do Fundão e D. Emília ri até lhe doerem as costas. Salazar ouve mais do que fala.',
      },
      {
        id: 'igreja',
        label: 'Ir à missa do Galo com o Dr. Antero e voltar a pé para casa.',
        effects: { flags: { priv_t17: 'igreja' } },
        outcome:
          'Os dois sobem a pé até São Bento, de colarinho levantado contra o frio. Na rua, os que os reconhecem fazem continência.',
      },
      {
        id: 'gabinete',
        label: 'Cear depressa e fechar-se no gabinete: há três frentes.',
        effects: { flags: { priv_t17: 'gabinete' }, meters: { autoridade: 0.5 } },
        outcome:
          'A luz do gabinete fica acesa até de madrugada. D. Emília deixa-lhe um prato tapado à porta; quando o levanta, às duas da manhã, o bacalhau está frio.',
      },
    ],
  },
  {
    id: 'priv_t18',
    turn: 18,
    eyebrow: 'Residência de São Bento · Setenta e oito anos',
    dateLabel: 'Abril de 1967',
    title: 'Os setenta e oito anos',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1967. O Presidente do Conselho faz setenta e oito anos. D. Emília pôs o bolo na mesa da cozinha e o Dr. Antero chegou do Fundão com o vinho do Dão.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Setenta e oito anos, e o senhor teima em governar sozinho um País que emigra. Coma o bolo e faça uma sesta; o mundo aguenta uma sesta.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'jantar',
        label: 'Jantar com os dois à mesa da cozinha, sem telefones nem despachos.',
        effects: { flags: { priv_t18: 'jantar' } },
        outcome:
          'Comem sopa, bolo de azeite e queijo. O Dr. Antero conta a história do Fundão e D. Emília ri. Às onze horas, ninguém fala de guerra.',
      },
      {
        id: 'ministros',
        label: 'Receber os cumprimentos dos ministros e voltar aos despachos.',
        effects: { flags: { priv_t18: 'ministros' }, meters: { autoridade: 0.4 } },
        outcome:
          'Os ministros passam pelo gabinete em fila; o Dr. Antero espera na cozinha e volta para o Fundão sem esperar pelo bolo.',
      },
      {
        id: 'trabalhar',
        label: 'Trabalhar até tarde: o Orçamento não espera por aniversários.',
        effects: { flags: { priv_t18: 'trabalhar' }, meters: { autoridade: 0.4 } },
        outcome: 'A luz do gabinete fica acesa até à uma da manhã. O bolo fica debaixo de um pano.',
      },
    ],
  },
  {
    id: 'priv_t19',
    turn: 19,
    eyebrow: 'Residência de São Bento · Agosto de 1967',
    dateLabel: 'Agosto de 1967',
    title: 'As mãos de D. Emília',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1967. D. Emília tem as mãos deformadas pela artrose e, há semanas, deixa cair tachos e açucareiros. Não se queixa; cobre as mãos com um pano quando o Presidente do Conselho está à mesa.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, é a idade a chegar às mãos. Ainda dou conta do jantar; se um dia não der, a minha sobrinha vem ajudar.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'ajudante',
        label: 'Contratar uma ajudante para a cozinha, paga pelo Estado.',
        effects: { flags: { priv_t19: 'ajudante' } },
        outcome:
          'Uma sobrinha de D. Emília passa a vir três dias por semana. D. Emília resiste, depois agradece; as mãos descansam e a cozinha continua a cheirar a sopa.',
      },
      {
        id: 'descanso',
        label: 'Pedir-lhe que descanse e servir-lhe o chá com as suas próprias mãos.',
        effects: { flags: { priv_t19: 'descanso' } },
        outcome:
          'Salazar prepara o chá, queima os dedos na chaleira e leva-o à cozinha. D. Emília ri e chora ao mesmo tempo. Nessa noite, o jantar é simples e ninguém se importa.',
      },
      {
        id: 'rotina',
        label: 'Não notar: D. Emília sempre deu conta e continuará a dar.',
        effects: { flags: { priv_t19: 'rotina' }, meters: { autoridade: 0.2 } },
        outcome:
          'A rotina continua. D. Emília parte menos pratos, esconde melhor as mãos e nunca se queixa. A casa de São Bento é governada como sempre: sem queixas e sem palavras a mais.',
      },
    ],
  },
  {
    id: 'priv_t20',
    turn: 20,
    eyebrow: 'Residência de São Bento · Natal de 1967',
    dateLabel: 'Dezembro de 1967',
    title: 'O Natal de 1967',
    blocks: [
      {
        kind: 'narrator',
        text: '24 de Dezembro de 1967. Lisboa ainda limpa a lama das cheias de Novembro. Em São Bento, D. Emília pôs a toalha boa na mesa da cozinha e o Dr. Antero chegou do Fundão com castanhas e uma caixa de velas para as vítimas.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Vossa Excelência viu as cheias pela janela do gabinete. Há gente em Lisboa que as viu pela porta de casa. Esta noite, ao menos, coma com os seus e deixe-se ficar.',
      },
    ],
    daysLater: 'Na manhã de Natal',
    choices: [
      {
        id: 'bairros',
        label: 'Visitar os bairros atingidos pelas cheias, na manhã de Natal.',
        effects: { flags: { priv_t20: 'bairros' } },
        outcome:
          'Salazar sai de São Bento sem escolta e visita três bairros atingidos. Fala com mulheres que perderam tudo, promete casas e ouve nomes que não estavam nos relatórios. Ao voltar, o jantar está frio e ele come-o todo.',
      },
      {
        id: 'mesa',
        label: 'Sentar-se à mesa da cozinha e deixar que falem eles.',
        effects: { flags: { priv_t20: 'mesa' } },
        outcome:
          'Comem bacalhau, castanhas e arroz doce. O Dr. Antero fala das cheias do Fundão de 1955; D. Emília fala das vítimas de Lisboa. Salazar ouve mais do que fala.',
      },
      {
        id: 'gabinete',
        label: 'Cear depressa e voltar ao gabinete: há relatórios das três frentes.',
        effects: { flags: { priv_t20: 'gabinete' }, meters: { autoridade: 0.5 } },
        outcome:
          'A luz do gabinete fica acesa até de madrugada. D. Emília deixa-lhe um prato tapado à porta; quando o levanta, às duas da manhã, o bacalhau está frio.',
      },
    ],
  },
  {
    id: 'priv_t21',
    turn: 21,
    eyebrow: 'Residência de São Bento · Setenta e nove anos',
    dateLabel: 'Abril de 1968',
    title: 'Os setenta e nove anos',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1968. O Presidente do Conselho faz setenta e nove anos. D. Emília pôs o bolo de azeite na mesa da cozinha e o Dr. Antero chegou do Fundão com o vinho do Dão e uma cara de médico.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Setenta e nove anos. Vossa Excelência sabe que eu não dou conselhos que não possa repetir à mesa: coma o bolo, durma mais e não pense que o País é eterno.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'jantar',
        label: 'Jantar com os dois à mesa da cozinha, sem telefones nem despachos.',
        effects: { flags: { priv_t21: 'jantar' } },
        outcome:
          'Comem sopa, bolo de azeite e queijo. O Dr. Antero conta a história do Fundão e D. Emília ri até lhe doerem as costas. Salazar ouve mais do que fala.',
      },
      {
        id: 'ministros',
        label: 'Receber os cumprimentos dos ministros e voltar aos despachos.',
        effects: { flags: { priv_t21: 'ministros' }, meters: { autoridade: 0.4 } },
        outcome:
          'Os ministros passam pelo gabinete em fila; o Dr. Antero espera na cozinha e volta para o Fundão sem esperar pelo bolo.',
      },
      {
        id: 'trabalhar',
        label: 'Trabalhar até tarde: há três frentes e uma sucessão que ninguém menciona.',
        effects: { flags: { priv_t21: 'trabalhar' }, meters: { autoridade: 0.4 } },
        outcome: 'A luz do gabinete fica acesa até à uma da manhã. O bolo fica debaixo de um pano.',
      },
    ],
  },
  {
    id: 'priv_t22',
    turn: 22,
    eyebrow: 'Forte de Santo António · Estoril',
    dateLabel: 'Agosto de 1968',
    title: 'O quarto do Estoril',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1968. Depois da queda da cadeira na varanda, Salazar insiste em ficar no Estoril. D. Emília trouxe a sopa num termo; o Dr. Antero apareceu de carro, com o estojo de couro debaixo do braço.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'Deixe-me ver essa cabeça, António. Uma queda aos setenta e nove anos não é uma anedota. Se não me deixar examiná-lo hoje, escrevo a Tomás — e desta vez falo a sério.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'exame',
        label: 'Deixar o Dr. Antero examiná-lo e seguir-lhe as instruções.',
        effects: { flags: { priv_t22: 'exame' } },
        outcome:
          'O Dr. Antero examina-o durante meia hora, franze a testa e recomenda repouso e um especialista em Lisboa. Salazar promete; D. Emília anota as instruções num papel.',
      },
      {
        id: 'trabalhar',
        label: 'Continuar a despachar na varanda: a cabeça dói, mas o País não para.',
        effects: { flags: { priv_t22: 'trabalhar' }, meters: { autoridade: 0.4 } },
        outcome:
          'Salazar despacha na varanda até ao fim da tarde, com os papéis presos por um peso de vidro. O Dr. Antero vai-se embora sem se despedir; D. Emília fica à porta, de braços cruzados.',
      },
      {
        id: 'tomas',
        label: 'Escrever a Américo Tomás uma carta reservada sobre o estado da governação.',
        effects: { flags: { priv_t22: 'tomas' }, meters: { autoridade: 0.2 } },
        outcome:
          'Salazar escreve à mão uma carta reservada ao Presidente da República. Fala do Governo, das forças e do que deve ser feito se ele faltar. Fecha o envelope, entrega-o a D. Emília e não volta a mencioná-lo.',
      },
    ],
  },
  {
    id: 'priv_t23',
    turn: 23,
    eyebrow: 'Residência de São Bento · Dezembro de 1968',
    dateLabel: 'Dezembro de 1968',
    title: 'O jornal de D. Emília',
    blocks: [
      {
        kind: 'narrator',
        text: 'Dezembro de 1968. Em São Bento, o novo Presidente do Conselho governa o País; Salazar continua a receber um jornal impresso só para ele, com as notícias de um mundo em que ainda manda. D. Emília entra no quarto com o chá e o jornal dobrado.',
      },
      {
        kind: 'speech',
        speaker: 'D. Emília Pais',
        role: 'Governanta da residência de São Bento',
        portrait: 'emilia',
        text: 'Senhor Presidente, trouxe-lhe o jornal e o chá. O senhor Dr. Antero mandou dizer que passa amanhã para o ver — se quiser, leio eu as notícias em voz alta.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'ficcao',
        label: 'Deixar que D. Emília leia o jornal falso como se fosse verdade.',
        effects: { flags: { priv_t23: 'ficcao' } },
        outcome:
          'D. Emília lê em voz alta as notícias do jornal falso: obras, audiências, um País que continua a ser governado por ele. Salazar ouve e faz perguntas. À porta, D. Emília dobra o jornal e fica um momento em silêncio.',
      },
      {
        id: 'verdade',
        label: 'Pedir-lhe que lhe leia o jornal verdadeiro, com o nome do sucessor.',
        effects: { flags: { priv_t23: 'verdade' } },
        outcome:
          'D. Emília hesita, depois lê o jornal verdadeiro em voz baixa: o nome do novo Presidente do Conselho, os ministros, as decisões. Salazar ouve até ao fim sem interromper. Quando ela acaba, diz: «Obrigado. Podes ir.»',
      },
      {
        id: 'silencio',
        label: 'Ficar em silêncio, de olhos abertos, sem que ninguém leia nada.',
        effects: { flags: { priv_t23: 'silencio' } },
        outcome:
          'Salazar fica em silêncio. D. Emília pousa o jornal na mesa de cabeceira, serve o chá e sai em bicos de pés. A casa de São Bento fica assim: cheia de cuidados e vazia de verdade.',
      },
    ],
  },
];
