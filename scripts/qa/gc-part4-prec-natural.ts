import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, resolveTurn, validateOrders, nextTheatreCue,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { computePrecEndingId } from '../../src/content/era1974/endings';
import { getEnding } from '../../src/content/era1961/endings';
import type { GameState } from '../../src/sim/types';

function precState(turn: number, overrides: Partial<GameState> = {}, flags: Record<string, any> = {}, sentiments: Record<string, number> = {}): GameState {
  const base = createInitialState(1961);
  return {
    ...base,
    phase: 'briefing',
    turn,
    flags: { precAtivo: true, precChegada: 'abril', precLegitimidade: 80, ...flags },
    sentiments: { monarquicos: 18, catolicos: 55, republicanos: 46, comunistas: 56, conservadores: 54, retornados: 42, ...sentiments },
    playedScenes: ['p_santa_maria', ...base.playedScenes],
    ...overrides,
  };
}
function answerModerate(st: GameState): Record<string, string> {
  const ans: Record<string, string> = {};
  for (const r of requestsForTurn(st.turn)) {
    const preferred = r.id === 'req_prec_constituicao' ? 'compromisso' : r.id === 'req_prec_presidencia' ? 'eleicoes' : r.id === 'req_prec_pcp' ? 'tolerar' : r.id === 'req_prec_descolonizacao' ? 'negociar' : r.id === 'req_prec_seguranca' ? 'limitar' : r.id === 'req_prec_economia' ? 'moderar' : r.id === 'req_prec_resultados' ? 'governar_ps' : r.id === 'req_prec_retornados' ? 'acolher' : r.id === 'req_prec_verao' ? 'legalidade' : r.id === 'req_prec_norte' ? 'pacto_norte' : r.options[0].id;
    ans[r.id] = r.options.some(o => o.id === preferred) ? preferred : r.options[0].id;
  }
  return ans;
}
function playTurns(start: GameState, from: number, to: number, scenePicks: Record<string, string>, answerPicks?: Record<string, string>): { state: GameState; reports: any[]; scenes: string[] } {
  let s = start;
  const reports: any[] = [];
  const scenes: string[] = [];
  for (let t = from; t <= to; t++) {
    s = enterScenes(s, t);
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      scenes.push(sc.id);
      const pick = scenePicks[sc.id] ?? sc.choices[0].id;
      if (!sc.choices.some(c => c.id === pick)) throw new Error(`bad pick ${sc.id}:${pick} options=${sc.choices.map(c=>c.id)}`);
      s = chooseOption(s, pick); s = advanceScene(s);
      if (++guard > 30) throw new Error('loop');
    }
    const o = emptyOrders();
    const ans = answerModerate(s);
    for (const r of requestsForTurn(t)) {
      const pick = answerPicks?.[r.id] ?? ans[r.id];
      o.answers[r.id] = r.options.some(x => x.id === pick) ? pick : r.options[0].id;
    }
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`t${t} orders: ${errs.join('; ')}`);
    const res = resolveTurn(s, o);
    reports.push(res.report);
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  return { state: s, reports, scenes };
}

async function main() {
  // 1) prec_guerra_civil autogestao + 25 Nov nove_vitoria, t34 moderate
  {
    const s33 = precState(33, {}, {}, { comunistas: 56, conservadores: 54 });
    s33.meters.ordem = 45;
    const enter = enterScenes(s33, 33);
    const queue33 = enter.sceneQueue;
    const picks33 = { prec_guerra_civil: 'autogestao', p33_verao_quente: 'defender_legalidade', p33_25_novembro: 'nove_vitoria' };
    const r33 = playTurns(s33, 33, 34, picks33);
    const lastReport = r33.reports[r33.reports.length - 1];
    const t33Report = r33.reports[0];
    console.log('AUTOGESTAO_25NOV', JSON.stringify({
      queue33, scenes: r33.scenes, ending: r33.state.endingId, compute: computePrecEndingId(r33.state),
      title: getEnding(r33.state.endingId as any, r33.state).title,
      flags: { autogestao: r33.state.flags.precAutogestao, nove: r33.state.flags.precNoveVitoria, unidade: r33.state.flags.precUnidadeNacional, lei: r33.state.flags.precLeiMarcial, compromisso: r33.state.flags.precConstituicaoCompromisso, eleicoes: r33.state.flags.precEleicoes1976 },
      t33Narrative: t33Report.narrative, t34Narrative: lastReport.narrative, t34Warnings: lastReport.warnings,
      endingParagraphs: getEnding(r33.state.endingId as any, r33.state).paragraphs,
    }, null, 2));
  }
  // 2) prec_guerra_civil lei_marcial + 25 Nov nove_vitoria, t34 moderate (settlement)
  {
    const s33 = precState(33);
    s33.meters.ordem = 45;
    const picks33 = { prec_guerra_civil: 'lei_marcial', p33_verao_quente: 'defender_legalidade', p33_25_novembro: 'nove_vitoria' };
    const r = playTurns(s33, 33, 34, picks33);
    const lastReport = r.reports[r.reports.length - 1];
    console.log('LEIMARCIAL_MODERATE', JSON.stringify({
      scenes: r.scenes, ending: r.state.endingId, title: getEnding(r.state.endingId as any, r.state).title,
      flags: { lei: r.state.flags.precLeiMarcial, nove: r.state.flags.precNoveVitoria, compromisso: r.state.flags.precConstituicaoCompromisso, eleicoes: r.state.flags.precEleicoes1976 },
      t33Narrative: r.reports[0].narrative, t33Warnings: r.reports[0].warnings,
      t34Narrative: lastReport.narrative, t34Warnings: lastReport.warnings,
      endingParagraphs: getEnding(r.state.endingId as any, r.state).paragraphs,
    }, null, 2));
  }
  // 3) prec_guerra_civil lei_marcial + t34 conservative revision + no positive settlement
  {
    const s33 = precState(33, {}, { precLegitimidade: 40 }, { comunistas: 56, conservadores: 54 });
    s33.meters.ordem = 45;
    const picks33 = { prec_guerra_civil: 'lei_marcial', p33_verao_quente: 'estado_sitio' };
    const r = playTurns(s33, 33, 34, picks33, { req_prec_constituicao: 'revisao', req_prec_presidencia: 'tutela' });
    const lastReport = r.reports[r.reports.length - 1];
    console.log('LEIMARCIAL_CONS', JSON.stringify({
      scenes: r.scenes, ending: r.state.endingId, title: getEnding(r.state.endingId as any, r.state).title,
      flags: { lei: r.state.flags.precLeiMarcial, constCons: r.state.flags.precConstituicaoConservadora, eleicoes: r.state.flags.precEleicoes1976, tutela: r.state.flags.precTutelaMilitar },
      t34Narrative: lastReport.narrative, t34Warnings: lastReport.warnings,
    }, null, 2));
  }
  // 4) prec_guerra_civil unidade_nacional + 25 Nov nove_vitoria + moderate
  {
    const s33 = precState(33);
    s33.meters.ordem = 45;
    const picks33 = { prec_guerra_civil: 'unidade_nacional', p33_verao_quente: 'defender_legalidade', p33_25_novembro: 'nove_vitoria' };
    const r = playTurns(s33, 33, 34, picks33);
    console.log('UNIDADE_MODERATE', JSON.stringify({ ending: r.state.endingId, flags: { unidade: r.state.flags.precUnidadeNacional, nove: r.state.flags.precNoveVitoria }, t34Warnings: r.reports[1].warnings }));
  }
}
main().catch(e => { console.error(e); process.exit(1); });
