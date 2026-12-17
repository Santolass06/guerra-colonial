import type { GameState, TheatreState } from './types';

export const WAR_LOSS_CONTROL_FLOOR = 25;
export const WAR_LOSS_GUERRILLA_CEIL = 70;
export const THEATRE_LOST_CONTROL = 15;
export const BANKRUPT_RESERVES = -4000;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Positive education request answers that build the reform mandate (kept separate from scene reformScore). */
export function reformRequestScore(state: Pick<GameState, 'flags'>): number {
  const f = state.flags;
  return [
    f.req_escola_sim,
    f.req_estudantes_sim,
    f.req_professores_sim,
    f.req_professores_1964,
    f.req_escolas_1965,
    f.req_bolsas_1966,
    f.req_professora_chai,
    f.req_professores_colocados,
    f.req_escolas_1968,
  ].filter((v) => v === true).length;
}

/** Hearts-and-minds / counter-insurgency operations build the reform record (max +4). */
export function counterInsurgencyCredit(state: Pick<GameState, 'flags'>): number {
  const f = state.flags;
  let n = 0;
  if (f.aldeamentos === true) n++;
  if (f.africanizacao === true) n++;
  if (f.guinePatrulhasFeita === true || f.guinePatrulhas === true) n++;
  if (f.sectorF === true) n++;
  if (f.sanzalasFeita === true || f.opSanzalasFeita === true) n++;
  return Math.min(4, n);
}

/** Coercive record exposed in PREC currents and legitimacy (max 3). */
export function coercionRecord(state: Pick<GameState, 'flags'>): number {
  const f = state.flags;
  let n = 0;
  if (f.maroscaFeita === true || f.maroscaExposta === true) n++;
  if (f.comandosFeito === true || f.comandosFeitos === true) n++;
  if (f.marVerdeExposto === true) n++;
  return Math.min(3, n);
}

/** 0 = holding, 1 = total loss of a theatre (territorial control dominates, insurgency weighs 40%). */
export function theatreLoss(t: TheatreState): number {
  const byControl = clamp((WAR_LOSS_CONTROL_FLOOR - t.controlo) / WAR_LOSS_CONTROL_FLOOR, 0, 1);
  const byGuerrilla = clamp((t.guerrilha - WAR_LOSS_GUERRILLA_CEIL) / (100 - WAR_LOSS_GUERRILLA_CEIL), 0, 1);
  return 0.6 * byControl + 0.4 * byGuerrilla;
}

export function isTheatreLost(t: TheatreState): boolean {
  return t.controlo <= THEATRE_LOST_CONTROL;
}

export function warCollapseScore(state: Pick<GameState, 'theatres'>): number {
  const a = theatreLoss(state.theatres.angola);
  const g = theatreLoss(state.theatres.guine);
  const m = theatreLoss(state.theatres.mocambique);
  return clamp(0.5 * a + 0.25 * g + 0.25 * m, 0, 1);
}

export function frontsLost(state: Pick<GameState, 'theatres'>): number {
  return [state.theatres.angola, state.theatres.guine, state.theatres.mocambique].filter(isTheatreLost).length;
}

export function isMilitaryCollapsed(state: Pick<GameState, 'theatres'>): boolean {
  return isTheatreLost(state.theatres.angola) || frontsLost(state) >= 2 || warCollapseScore(state) >= 0.5;
}

export function deficitQuarters(state: Pick<GameState, 'flags'>): number {
  const v = state.flags.deficitQuarters;
  return typeof v === 'number' ? v : 0;
}

export function isBankrupt(state: Pick<GameState, 'flags' | 'reservas'>): boolean {
  return state.reservas < BANKRUPT_RESERVES || state.flags.criseTesouro === true;
}

export function debtSeverity(state: Pick<GameState, 'flags' | 'reservas'>): number {
  const depth = clamp(-state.reservas / 8000, 0, 1);
  const crisis = state.flags.criseTesouro === true ? 0.35 : state.flags.criseFinanceiraHist === true ? 0.15 : 0;
  return clamp(depth + crisis, 0, 1);
}

export function legacyLegitimacy(state: Pick<GameState, 'flags' | 'reservas' | 'theatres'>): number {
  const w = warCollapseScore(state);
  const d = debtSeverity(state);
  let v = 50;
  v += Math.min(18, 3 * reformRequestScore(state));
  v += Math.min(12, 4 * counterInsurgencyCredit(state));
  v -= 30 * w;
  if (isMilitaryCollapsed(state)) v -= 20;
  v -= 28 * d;
  if (isBankrupt(state)) v -= 10;
  if (state.reservas >= 1500 && !isBankrupt(state)) v += 8;
  return clamp(Math.round(v), 0, 100);
}
