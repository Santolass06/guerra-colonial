import type {
  BranchId,
  Effect,
  FundingSource,
  GameState,
  IntelLevel,
  OpGrade,
  OpSecrecy,
  OperationPlan,
  Orders,
  SceneBlock,
  TheatreCue,
  TheatreId,
  TheatreState,
} from './types';
import { hasText, mixFit } from './types';
import { hashSeed, mulberry32 } from './rng';

export const OP_GRADES: OpGrade[] = ['falha', 'parcial', 'historico', 'sucesso', 'excepcional'];

export interface TheatreMapPoint {
  id: string;
  x: number;
  y: number;
  label: string;
  kind: 'ponto' | 'objectivo' | 'base' | 'desembarque';
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: 'start' | 'middle' | 'end';
  labelPriority?: 1 | 2 | 3;
  lon?: number;
  lat?: number;
}

export interface TheatreMapRoute {
  id: string;
  from: string;
  to: string;
  kind: 'terra' | 'rio' | 'mar' | 'ar' | 'info';
  phase: number;
  via?: { x: number; y: number }[];
}

export type TheatreMapShapeKind =
  | 'terra'
  | 'costa'
  | 'lago'
  | 'rio'
  | 'fronteira'
  | 'planalto'
  | 'relevo'
  | 'mangal'
  | 'estrada';

export interface TheatreMapAnnotation {
  x: number;
  y: number;
  text: string;
  kind?: 'agua' | 'regiao' | 'relevo' | 'rio' | 'pais';
  rotate?: number;
  anchor?: 'start' | 'middle' | 'end';
  size?: 'sm' | 'md';
}

export type TheatreMapCorner = 'tl' | 'tr' | 'bl' | 'br';

export interface TheatreMapDef {
  id: string;
  title: string;
  viewBox: string;
  shapes: { id?: string; d: string; kind: TheatreMapShapeKind }[];
  points: TheatreMapPoint[];
  routes: TheatreMapRoute[];
  cartouche?: { title: string; subtitle?: string; note?: string };
  annotations?: TheatreMapAnnotation[];
  inset?: { x: number; y: number; w: number; h: number; label: string };
  layout?: { cartouche?: TheatreMapCorner; stamp?: TheatreMapCorner };
}

export interface OperationCallout {
  pointId?: string;
  routeId?: string;
  kind: 'terreno' | 'efectivo' | 'baixas' | 'data' | 'fonte';
  textPt: string;
  textEn: string;
  sourceRef: string;
}

export interface OperationSceneDef {
  id: string;
  opId: string;
  phaseIndex: number;
  kind: 'preparacao' | 'lancamento' | 'fase' | 'desfecho' | 'exposicao';
  eyebrow: string;
  dateLabel: string;
  title: string;
  hiddenTitle?: string;
  mapId: string;
  highlightPoints: string[];
  highlightRoutes: string[];
  /** Grade-neutral setup callouts. Historical or exposed callouts belong in a variant. */
  callouts?: OperationCallout[];
  calloutsByGrade?: Partial<Record<OpGrade, OperationCallout[]>>;
  /** Grade-neutral setup blocks. Outcome narration belongs in a grade/exposure variant. */
  blocks: SceneBlock[];
  blocksByGrade?: Partial<Record<OpGrade, SceneBlock[]>>;
  hiddenBlocks?: SceneBlock[];
  hiddenBlocksByGrade?: Partial<Record<OpGrade, SceneBlock[]>>;
  coverStory?: string;
}

export interface OperationPhaseDef {
  id: string;
  title: string;
  hiddenTitle?: string;
  turnOffset: number;
  points: string[];
  routes: string[];
  sceneId: string;
  situationPt?: string;
  situationEn?: string;
  progress: Record<OpGrade, string>;
  progressHidden?: Partial<Record<OpGrade, string>>;
  effects?: Effect;
  effectsByGrade?: Partial<Record<OpGrade, Effect>>;
}

export interface OperationOutcomeDef {
  grade: OpGrade;
  title: string;
  outcome: string;
  outcomeHidden?: string;
  effects?: Effect;
  press?: string;
}

export interface ExposureCoverOption {
  id: string;
  label: string;
  note: string;
  riskDelta: number;
  scoreDelta: number;
}

export interface OperationExposure {
  baseRisk: number;
  coverOptions: ExposureCoverOption[];
  effects: Effect;
}

export interface OperationCommander {
  id: string;
  name: string;
  role: string;
  branch: BranchId;
  fit: number;
  note: string;
}

export interface OperationProfile {
  opId: string;
  name: string;
  theatre: TheatreId;
  secrecy: OpSecrecy;
  mapId: string;
  fundingAllowed: FundingSource[];
  commanders: OperationCommander[];
  historicalPlan: OperationPlan;
  baselineTurn: number;
  reference: { controlo: number; guerrilha: number; apoio: number; internacional: number; fit: number };
  phases: OperationPhaseDef[];
  outcomes: Record<OpGrade, OperationOutcomeDef>;
  exposure?: OperationExposure;
  coverStory?: string;
  scenes: Record<string, OperationSceneDef>;
  leakTurn?: number;
  leakGrades?: OpGrade[];
}

export interface OpContext {
  turn: number;
  controlo: number;
  guerrilha: number;
  apoio: number;
  internacional: number;
  fit: number;
  flags: Record<string, number | string | boolean>;
}

export interface ScoreLine {
  label: string;
  value: number;
}

export interface ScoreResult {
  score: number;
  grade: OpGrade;
  lines: ScoreLine[];
}

export function opContextFromState(
  state: Pick<GameState, 'turn' | 'theatres' | 'meters' | 'flags'>,
  orders: Pick<Orders, 'ramos' | 'doutrina'>,
  theatre: TheatreId,
): OpContext {
  const t: TheatreState = state.theatres[theatre];
  return {
    turn: state.turn,
    controlo: t.controlo,
    guerrilha: t.guerrilha,
    apoio: t.apoio,
    internacional: state.meters.internacional,
    fit: mixFit(orders.ramos, orders.doutrina),
    flags: state.flags,
  };
}

export function gradeFromScore(score: number): OpGrade {
  if (score <= 24) return 'falha';
  if (score <= 39) return 'parcial';
  if (score <= 62) return 'historico';
  if (score <= 81) return 'sucesso';
  return 'excepcional';
}

export function treasuryShare(funding: FundingSource): number {
  switch (funding) {
    case 'orcamento':
      return 1;
    case 'reservados':
      return 0.35;
    case 'colonos':
      return 0;
    case 'estrangeiro':
      return 0.4;
    case 'requisicao':
      return 0;
  }
}

export function secretShare(funding: FundingSource): number {
  return funding === 'reservados' ? 0.65 : 0;
}

export function planTreasuryCost(opCost: number, profile: OperationProfile | undefined, plan: OperationPlan | undefined): number {
  if (!profile || !plan) return opCost;
  return Math.round(opCost * treasuryShare(plan.funding));
}

export function planSecretCost(opCost: number, profile: OperationProfile | undefined, plan: OperationPlan | undefined): number {
  if (!profile || !plan) return 0;
  return Math.round(opCost * secretShare(plan.funding));
}

export function planIsHistorical(profile: OperationProfile, plan: OperationPlan): boolean {
  const h = profile.historicalPlan;
  return plan.funding === h.funding && plan.commander === h.commander && plan.intel === h.intel && (plan.cover ?? '') === (h.cover ?? '');
}

const FUNDING_SCORE: Record<FundingSource, number> = {
  orcamento: 0,
  reservados: 0,
  colonos: -14,
  estrangeiro: 12,
  requisicao: -18,
};

const INTEL_SCORE: Record<IntelLevel, number> = {
  minima: -12,
  normal: 0,
  reforcada: 24,
};

export function exposureRiskFor(profile: OperationProfile, plan: OperationPlan): number {
  if (profile.secrecy !== 'secreta' || !profile.exposure) return 0;
  let risk = profile.exposure.baseRisk;
  const cover = profile.exposure.coverOptions.find((c) => c.id === plan.cover);
  if (!plan.cover) risk += 20;
  else if (!cover) risk += 15;
  else risk += cover.riskDelta;
  if (plan.intel === 'minima') risk += 15;
  else if (plan.intel === 'reforcada') risk -= 18;
  if (plan.funding === 'reservados') risk -= 8;
  else if (plan.funding === 'estrangeiro') risk += 5;
  else if (plan.funding === 'colonos') risk += 12;
  const commander = profile.commanders.find((c) => c.id === plan.commander);
  if (commander && commander.fit < 0.65) risk += 10;
  return Math.max(0, Math.min(100, Math.round(risk)));
}

export function isExposureBand(risk: number): 'baixo' | 'moderado' | 'elevado' | 'critico' {
  if (risk < 25) return 'baixo';
  if (risk < 50) return 'moderado';
  if (risk < 75) return 'elevado';
  return 'critico';
}

export function exposureRoll(seed: number, turn: number, opId: string, plan: OperationPlan): number {
  return mulberry32(hashSeed(seed, turn, opId, plan.funding, plan.commander, plan.intel, plan.cover ?? ''))();
}

export type ForcedExposureReason = 'falha' | 'historico' | 'leak' | 'risco';

export type ExposureForecast =
  | { kind: 'random' }
  | { kind: 'forced'; reason: ForcedExposureReason }
  | { kind: 'deferred'; leakTurn: number }
  | { kind: 'never' };

export function isLeakProfile(profile: OperationProfile): boolean {
  return profile.leakTurn !== undefined;
}

export function leakGradesFor(profile: OperationProfile): OpGrade[] {
  return profile.leakGrades ?? ['historico', 'parcial'];
}

export function forcedExposureReasonFor(
  profile: OperationProfile,
  plan: OperationPlan,
  grade: OpGrade,
  risk: number,
): ForcedExposureReason | null {
  if (profile.secrecy !== 'secreta') return null;
  if (grade === 'falha') return 'falha';
  if (isLeakProfile(profile)) {
    return leakGradesFor(profile).includes(grade) && isExposureBand(risk) === 'critico' ? 'leak' : null;
  }
  if (planIsHistorical(profile, plan)) return 'historico';
  return risk >= 100 ? 'risco' : null;
}

export function exposureForecastFor(
  profile: OperationProfile,
  plan: OperationPlan,
  grade: OpGrade,
  risk: number,
): ExposureForecast {
  const reason = forcedExposureReasonFor(profile, plan, grade, risk);
  if (reason) return { kind: 'forced', reason };
  if (profile.secrecy !== 'secreta') return { kind: 'never' };
  if (isLeakProfile(profile)) {
    return leakGradesFor(profile).includes(grade)
      ? { kind: 'deferred', leakTurn: profile.leakTurn as number }
      : { kind: 'never' };
  }
  return risk <= 0 ? { kind: 'never' } : { kind: 'random' };
}

export function initialExposureFor(
  profile: OperationProfile,
  plan: OperationPlan,
  grade: OpGrade,
  risk: number,
  roll: number,
): boolean {
  const forecast = exposureForecastFor(profile, plan, grade, risk);
  if (forecast.kind === 'forced') return true;
  if (forecast.kind === 'deferred' || forecast.kind === 'never') return false;
  return roll * 100 < risk;
}

export function isOperationExposed(
  profile: OperationProfile,
  plan: OperationPlan,
  grade: OpGrade,
  risk: number,
  roll: number,
): boolean {
  return initialExposureFor(profile, plan, grade, risk, roll);
}

export function exposureCueFor(profile: OperationProfile, opId: string): TheatreCue | undefined {
  if (!profile.exposure) return undefined;
  const phaseIndex = profile.phases.findIndex((phase) => profile.scenes[phase.sceneId]?.kind === 'exposicao');
  if (phaseIndex < 0) return undefined;
  return { opId, sceneId: profile.phases[phaseIndex].sceneId, phaseIndex };
}

function applyGates(profile: OperationProfile, plan: OperationPlan, grade: OpGrade): OpGrade {
  let g = grade;
  if (profile.secrecy === 'secreta') {
    const strongFunding = plan.funding === 'reservados' || plan.funding === 'estrangeiro';
    const topCommander = profile.commanders.find((c) => c.id === plan.commander)?.fit ?? 0;
    if (g === 'excepcional' && !(plan.intel === 'reforcada' && topCommander >= 0.85 && strongFunding)) g = 'sucesso';
    if (g === 'sucesso' && plan.intel === 'minima') g = 'parcial';
    if ((plan.funding === 'colonos' || plan.funding === 'requisicao') && (g === 'sucesso' || g === 'excepcional')) g = 'parcial';
  } else {
    if (g === 'excepcional' && plan.intel === 'minima') g = 'sucesso';
    if (plan.funding === 'requisicao' && g === 'excepcional') g = 'sucesso';
  }
  return g;
}

export function scoreOperation(profile: OperationProfile, plan: OperationPlan, ctx: OpContext): ScoreResult {
  const lines: ScoreLine[] = [];
  let score = 50;
  const add = (label: string, value: number) => {
    score += value;
    if (Math.abs(value) > 0.001) lines.push({ label, value: Math.round(value * 10) / 10 });
  };
  add('financiamento', FUNDING_SCORE[plan.funding]);
  const cmd = profile.commanders.find((c) => c.id === plan.commander);
  const hist = profile.commanders.find((c) => c.id === profile.historicalPlan.commander);
  add('comandante', ((cmd?.fit ?? 0.45) - (hist?.fit ?? 0.7)) * 25);
  add('informação', INTEL_SCORE[plan.intel]);
  if (profile.secrecy === 'secreta') {
    const cover = profile.exposure?.coverOptions.find((c) => c.id === plan.cover);
    add('cobertura', plan.cover ? (cover?.scoreDelta ?? -4) : -8);
  }
  add('timing', -Math.abs(ctx.turn - profile.baselineTurn) * 4);
  add('doutrina', (ctx.fit - profile.reference.fit) * 25);
  add('terreno', (ctx.controlo - profile.reference.controlo) * 0.08);
  add('guerrilha', (profile.reference.guerrilha - ctx.guerrilha) * 0.05);
  add('apoio', (ctx.apoio - profile.reference.apoio) * 0.04);
  add('internacional', (ctx.internacional - profile.reference.internacional) * 0.04);
  const grade = applyGates(profile, plan, gradeFromScore(score));
  return { score: Math.round(score * 10) / 10, grade, lines };
}

export function validateOperationPlan(
  profile: OperationProfile,
  plan: OperationPlan,
  ctx: { secretFunds: number; internacional: number; opCost: number },
): string | null {
  if (!profile.fundingAllowed.includes(plan.funding)) return 'Fonte de recursos não permitida para esta operação';
  if (!profile.commanders.some((c) => c.id === plan.commander)) return 'Comandante inválido';
  if (!['minima', 'normal', 'reforcada'].includes(plan.intel)) return 'Nível de informação inválido';
  if (profile.secrecy === 'secreta') {
    const covers = profile.exposure?.coverOptions ?? [];
    if (!plan.cover || !covers.some((c) => c.id === plan.cover)) return 'Operação secreta exige uma cobertura válida';
  }
  if (plan.funding === 'reservados' && Math.round(ctx.opCost * secretShare('reservados')) > ctx.secretFunds) {
    return 'Fundos reservados insuficientes';
  }
  if (plan.funding === 'estrangeiro' && ctx.internacional < 35) {
    return 'Apoio estrangeiro indisponível com Internacional abaixo de 35';
  }
  return null;
}

export function phaseOutcomeEffects(phase: OperationPhaseDef, grade: OpGrade): Effect | undefined {
  return phase.effectsByGrade?.[grade] ?? phase.effects;
}

export function isHiddenExposurePhase(
  profile: OperationProfile,
  phase: OperationPhaseDef,
  exposed: boolean,
): boolean {
  return profile.secrecy === 'secreta' && !exposed && profile.scenes[phase.sceneId]?.kind === 'exposicao';
}

export function phaseTitleFor(
  profile: OperationProfile,
  phase: OperationPhaseDef,
  exposed: boolean,
): string {
  const selected = isHiddenExposurePhase(profile, phase, exposed) ? phase.hiddenTitle : phase.title;
  return hasText(selected) ? selected : profile.name;
}

export function sceneTitleFor(
  profile: OperationProfile,
  scene: OperationSceneDef,
  exposed: boolean,
): string {
  const hidden = profile.secrecy === 'secreta' && !exposed && scene.kind === 'exposicao';
  const selected = hidden ? scene.hiddenTitle : scene.title;
  return hasText(selected) ? selected : profile.name;
}

export function outcomeTitleFor(profile: OperationProfile, grade: OpGrade, exposed: boolean): string {
  const selected = profile.secrecy === 'secreta' && !exposed ? profile.name : profile.outcomes[grade].title;
  return hasText(selected) ? selected : profile.name;
}

export const HIDDEN_PROGRESS_FALLBACK =
  'A operação permanece sob cobertura; o balanço detalhado fica reservado à verificação.';
export const HIDDEN_OUTCOME_FALLBACK =
  'A operação permanece sob cobertura e não há crédito público.';

export function progressLineFor(
  profile: OperationProfile,
  phase: OperationPhaseDef,
  grade: OpGrade,
  exposed: boolean,
): string {
  const hidden = profile.secrecy === 'secreta' && !exposed;
  const selected = hidden ? phase.progressHidden?.[grade] : phase.progress[grade];
  if (hasText(selected)) return selected;
  return hidden ? HIDDEN_PROGRESS_FALLBACK : profile.name;
}

export function outcomeTextFor(profile: OperationProfile, grade: OpGrade, exposed: boolean): string {
  const hidden = profile.secrecy === 'secreta' && !exposed;
  const outcome = profile.outcomes[grade];
  const selected = hidden ? outcome.outcomeHidden : outcome.outcome;
  if (hasText(selected)) return selected;
  return hidden ? HIDDEN_OUTCOME_FALLBACK : profile.name;
}

export function sceneBlocksFor(
  profile: OperationProfile,
  scene: OperationSceneDef,
  exposed: boolean,
  grade?: OpGrade,
): SceneBlock[] {
  const hidden = profile.secrecy === 'secreta' && !exposed;
  const hasGradeVariants = scene.blocksByGrade !== undefined;
  if (hidden) {
    if (grade && scene.hiddenBlocksByGrade?.[grade]) return scene.hiddenBlocksByGrade[grade];
    // `blocks` is the setup-only default when grade variants exist. Never use a
    // public grade variant here: a hidden operation must not narrate its exposure.
    if (scene.hiddenBlocks) return scene.hiddenBlocks;
    return hasGradeVariants ? scene.blocks : [];
  }
  if (grade && scene.blocksByGrade?.[grade]) return scene.blocksByGrade[grade];
  // Without an authored grade variant, do not fall back to the static historical
  // outcome. The view uses the grade-aware progress line instead.
  if (grade && grade !== 'historico' && !hasGradeVariants) return [];
  return scene.blocks;
}

export function calloutsFor(
  profile: OperationProfile,
  scene: OperationSceneDef,
  exposed: boolean,
  grade?: OpGrade,
): OperationCallout[] {
  const hidden = profile.secrecy === 'secreta' && !exposed;
  const hasGradeVariants = scene.calloutsByGrade !== undefined;
  if (hidden) return hasGradeVariants ? scene.callouts ?? [] : [];
  if (grade && scene.calloutsByGrade?.[grade]) return scene.calloutsByGrade[grade];
  if (grade && grade !== 'historico' && !hasGradeVariants) return [];
  return scene.callouts ?? [];
}

