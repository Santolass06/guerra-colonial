import type { GameState } from '../../sim/types';
import type { Lang } from '../../i18n';

export interface Bond {
  id: 'emilia' | 'guedes' | 'helena' | 'mendes';
  archiveId: string;
  name: string;
  role: string;
  portrait: string;
  level: string;
  note: string;
}

function choice(state: GameState, turn: number): string {
  const v = state.flags[`priv_t${turn}`];
  return typeof v === 'string' ? v : '';
}

function ans(state: GameState, reqId: string): string {
  const v = state.flags[`ans_${reqId}`];
  return typeof v === 'string' ? v : '';
}

function levelFrom(score: number, tiers: [number, string][]): string {
  for (const [min, label] of tiers) if (score >= min) return label;
  return tiers[tiers.length - 1][1];
}

/** Qualitative relationship bonds, derived from private-life choices and request answers. */
export function bondStats(state: GameState): Bond[] {
  const c = (t: number) => choice(state, t);

  let emilia = 4;
  if (['cozinha', 'convidar'].includes(c(0))) emilia += 2;
  if (c(1) === 'caminhada' || c(1) === 'volta_carro') emilia += 1;
  else if (c(1) === 'trabalho') emilia -= 1;
  if (c(10) === 'adiar') emilia -= 1;
  if (c(19) === 'rotina') emilia -= 1;
  if (['ceia', 'brinde'].includes(c(5))) emilia += 1;
  if (c(10) === 'visitar') emilia += 2;
  if (['ajudante', 'descanso'].includes(c(19))) emilia += 2;
  if (c(20) === 'bairros') emilia += 1;
  if (c(23) === 'verdade') emilia += 2;
  const emiliaLevel = levelFrom(emilia, [[9, 'Íntima'], [6, 'Leal'], [4, 'Cordial'], [0, 'Distante']]);
  const emiliaNote =
    emiliaLevel === 'Íntima'
      ? 'D. Emília é a única pessoa em São Bento que lhe diz a verdade sem medo — e a que o conhece melhor.'
      : emiliaLevel === 'Leal'
        ? 'D. Emília serve, arruma e fica; às vezes senta-se à mesa como se fosse família.'
        : emiliaLevel === 'Cordial'
          ? 'D. Emília cumpre o seu ofício com discrição; a casa é arrumada e silenciosa.'
          : 'D. Emília já quase não fala com o Presidente do Conselho além do necessário.';

  let guedes = 4;
  if (c(0) === 'convidar') guedes += 2;
  if (c(1) === 'caminhada') guedes += 2;
  if (c(2) === 'falar_goa') guedes += 2;
  if (['ouvir', 'carta'].includes(c(7))) guedes += 2;
  else if (c(7) === 'fechar') guedes -= 2;
  if (['visitar', 'tratamento'].includes(c(12))) guedes += 2;
  else if (c(12) === 'telefonar') guedes -= 2;
  if (c(13) === 'fundao') guedes += 2;
  else if (c(13) === 'rotina') guedes -= 2;
  if (c(16) === 'fundao') guedes += 1;
  if (c(23) === 'verdade') guedes += 1;
  const guedesLevel = levelFrom(guedes, [[10, 'Amigo de sempre'], [7, 'Amigo próximo'], [4, 'Amigo'], [0, 'Afastado']]);
  const guedesNote =
    guedesLevel === 'Amigo de sempre'
      ? 'O Dr. Antero continua a tratá-lo pelo nome, a ralhar com ele e a aparecer sem ser chamado.'
      : guedesLevel === 'Amigo próximo'
        ? 'O Dr. Antero aparece de vez em quando do Fundão, com o estojo de couro e uma história nova.'
        : guedesLevel === 'Amigo'
          ? 'O Dr. Antero telefona e manda postais; as visitas são cada vez mais raras.'
          : 'O Dr. Antero deixou de aparecer em São Bento. A amizade ficou reduzida a um cartão de Natal.';

  let helena = 2;
  if (c(3) === 'semana') helena += 2;
  else if (c(3) === 'dias') helena += 1;
  else if (c(3) === 'recusar') helena -= 2;
  if (['ceia', 'brinde'].includes(c(5))) helena += 1;
  if (['ferias', 'visitar'].includes(c(10))) helena += 1;
  if (c(14) === 'brinde' || c(14) === 'mesa') helena += 1;
  const helenaLevel = levelFrom(helena, [[5, 'Lealdade incondicional'], [3, 'Lealdade'], [1, 'Profissional'], [-99, 'Distante']]);
  const helenaNote =
    helenaLevel === 'Lealdade incondicional'
      ? 'D. Helena de Sousa já não é só a secretária: é das poucas pessoas em quem o Presidente do Conselho confia sem reservas.'
      : helenaLevel === 'Lealdade'
        ? 'D. Helena escreve-lhe as cartas com cuidado e fica até tarde quando é preciso.'
        : helenaLevel === 'Profissional'
          ? 'D. Helena cumpre o horário, escreve impecavelmente e não fala mais do que o serviço.'
          : 'D. Helena entrega as cartas e sai; há semanas que não lhe dirige uma palavra que não seja de serviço.';

  let mendes = 1;
  const mendesReqs = [['req_mendes_licencas', 2], ['req_mendes_enfermaria', 2], ['req_mendes_natal_1965', 1], ['req_mendes_1969', 2], ['req_mendes_1974', 1]] as const;
  for (const [id, w] of mendesReqs) {
    const a = ans(state, id);
    if (a === 'sim') mendes += w;
    else if (a === 'parcial') mendes += 1;
    else if (a === 'nao') mendes -= 1;
  }
  const a1973 = ans(state, 'req_mendes_1973');
  if (a1973 === 'rever') mendes += 2;
  else if (a1973 === 'reprimir') mendes -= 2;
  const mendesLevel = levelFrom(mendes, [[6, 'Confiança'], [3, 'Respeito'], [1, 'Cordial'], [-99, 'Dececionado']]);
  const mendesNote =
    mendesLevel === 'Confiança'
      ? 'O capitão Mendes escreve-lhe como a um chefe que ouve: as cartas dele falam de homens, não de estatísticas.'
      : mendesLevel === 'Respeito'
        ? 'O capitão Mendes cumpre as ordens e escreve quando é preciso.'
        : mendesLevel === 'Cordial'
          ? 'O capitão Mendes escreve pouco; quando escreve, é para tratar do serviço.'
          : 'O capitão Mendes deixou de escrever. As cartas que chegam do Leste já não vêm assinadas por ele.';

  return [
    { id: 'emilia', archiveId: 'emilia', name: 'D. Emília Pais', role: 'Governanta de São Bento', portrait: 'emilia', level: emiliaLevel, note: emiliaNote },
    { id: 'guedes', archiveId: 'guedes', name: 'Dr. Antero Guedes', role: 'Médico e amigo de Coimbra', portrait: 'guedes', level: guedesLevel, note: guedesNote },
    { id: 'helena', archiveId: 'secretary', name: 'D. Helena de Sousa', role: 'Secretária do Presidente do Conselho', portrait: 'secretary', level: helenaLevel, note: helenaNote },
    { id: 'mendes', archiveId: 'mendes', name: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', level: mendesLevel, note: mendesNote },
  ];
}

const BOND_ROLE_EN: Record<string, string> = {
  'Governanta de São Bento': 'Housekeeper at São Bento',
  'Médico e amigo de Coimbra': 'Doctor and friend from Coimbra',
  'Secretária do Presidente do Conselho': 'Secretary to the President of the Council',
  'Oficial do Exército em Angola': 'Army officer in Angola',
};

const BOND_LEVEL_EN: Record<string, string> = {
  'Íntima': 'Intimate',
  Leal: 'Loyal',
  Cordial: 'Cordial',
  Distante: 'Distant',
  'Amigo de sempre': 'Old friend',
  'Amigo próximo': 'Close friend',
  Amigo: 'Friend',
  Afastado: 'Estranged',
  'Lealdade incondicional': 'Unconditional loyalty',
  Lealdade: 'Loyalty',
  Profissional: 'Professional',
  Confiança: 'Trust',
  Respeito: 'Respect',
  Dececionado: 'Disappointed',
};

const BOND_NOTE_EN: Record<string, string> = {
  'D. Emília é a única pessoa em São Bento que lhe diz a verdade sem medo — e a que o conhece melhor.':
    'D. Emília is the only person at São Bento who tells him the truth without fear — and who knows him best.',
  'D. Emília serve, arruma e fica; às vezes senta-se à mesa como se fosse família.':
    'D. Emília serves, tidies up and stays; sometimes she sits at the table as if she were family.',
  'D. Emília cumpre o seu ofício com discrição; a casa é arrumada e silenciosa.':
    'D. Emília performs her duties discreetly; the house is tidy and quiet.',
  'D. Emília já quase não fala com o Presidente do Conselho além do necessário.':
    'D. Emília rarely speaks to the President of the Council beyond what is necessary.',
  'O Dr. Antero continua a tratá-lo pelo nome, a ralhar com ele e a aparecer sem ser chamado.':
    'Dr. Antero still calls him by name, teases him and turns up uninvited.',
  'O Dr. Antero aparece de vez em quando do Fundão, com o estojo de couro e uma história nova.':
    'Dr. Antero appears from time to time from Fundão, with his leather case and a new story.',
  'O Dr. Antero telefona e manda postais; as visitas são cada vez mais raras.':
    'Dr. Antero telephones and sends postcards; visits are becoming rarer.',
  'O Dr. Antero deixou de aparecer em São Bento. A amizade ficou reduzida a um cartão de Natal.':
    'Dr. Antero no longer appears at São Bento. The friendship has been reduced to a Christmas card.',
  'D. Helena de Sousa já não é só a secretária: é das poucas pessoas em quem o Presidente do Conselho confia sem reservas.':
    'D. Helena de Sousa is no longer just the secretary: she is one of the few people the President of the Council trusts without reservation.',
  'D. Helena escreve-lhe as cartas com cuidado e fica até tarde quando é preciso.':
    'D. Helena writes his letters carefully and stays late when necessary.',
  'D. Helena cumpre o horário, escreve impecavelmente e não fala mais do que o serviço.':
    'D. Helena keeps office hours, writes impeccably and says nothing beyond her duties.',
  'D. Helena entrega as cartas e sai; há semanas que não lhe dirige uma palavra que não seja de serviço.':
    'D. Helena delivers the letters and leaves; for weeks she has not said a word to him that is not about her duties.',
  'O capitão Mendes escreve-lhe como a um chefe que ouve: as cartas dele falam de homens, não de estatísticas.':
    'Captain Mendes writes to him as to a chief who listens: his letters speak of men, not statistics.',
  'O capitão Mendes cumpre as ordens e escreve quando é preciso.':
    'Captain Mendes follows orders and writes when necessary.',
  'O capitão Mendes escreve pouco; quando escreve, é para tratar do serviço.':
    'Captain Mendes writes little; when he writes, it is about his duties.',
  'O capitão Mendes deixou de escrever. As cartas que chegam do Leste já não vêm assinadas por ele.':
    'Captain Mendes has stopped writing. The letters arriving from the East no longer carry his signature.',
};

/** Localize bond roles, levels and notes while preserving names, ids and portraits. */
export function bondStatsInLang(bonds: Bond[], lang: Lang): Bond[] {
  if (lang === 'pt') return bonds;
  return bonds.map((bond) => ({
    ...bond,
    role: BOND_ROLE_EN[bond.role] ?? bond.role,
    level: BOND_LEVEL_EN[bond.level] ?? bond.level,
    note: BOND_NOTE_EN[bond.note] ?? bond.note,
  }));
}

/** Whether any current PT bond field still lacks an EN entry. */
export function bondStatsNeedsFallback(bonds: Bond[]): boolean {
  return bonds.some(
    (bond) => !BOND_ROLE_EN[bond.role] || !BOND_LEVEL_EN[bond.level] || !BOND_NOTE_EN[bond.note],
  );
}
