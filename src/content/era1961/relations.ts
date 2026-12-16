import type { GameState } from '../../sim/types';

export interface Bond {
  id: 'emilia' | 'guedes' | 'helena' | 'mendes';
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
  const mendesLevel = levelFrom(mendes, [[6, 'Confiança'], [3, 'Respeito'], [1, 'Cordial'], [-99, 'Decepcionado']]);
  const mendesNote =
    mendesLevel === 'Confiança'
      ? 'O capitão Mendes escreve-lhe como a um chefe que ouve: as cartas dele falam de homens, não de estatísticas.'
      : mendesLevel === 'Respeito'
        ? 'O capitão Mendes cumpre as ordens e escreve quando é preciso.'
        : mendesLevel === 'Cordial'
          ? 'O capitão Mendes escreve pouco; quando escreve, é para tratar do serviço.'
          : 'O capitão Mendes deixou de escrever. As cartas que chegam do Leste já não vêm assinadas por ele.';

  return [
    { id: 'emilia', name: 'D. Emília Pais', role: 'Governanta de São Bento', portrait: 'emilia', level: emiliaLevel, note: emiliaNote },
    { id: 'guedes', name: 'Dr. Antero Guedes', role: 'Médico e amigo de Coimbra', portrait: 'guedes', level: guedesLevel, note: guedesNote },
    { id: 'helena', name: 'D. Helena de Sousa', role: 'Secretária do Presidente do Conselho', portrait: 'secretary', level: helenaLevel, note: helenaNote },
    { id: 'mendes', name: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', level: mendesLevel, note: mendesNote },
  ];
}
