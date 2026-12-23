import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  BRANCH_KEYS,
  CONTINGENTE_STEP,
  DOCTRINE_AXES,
  MAX_CONTINGENTE_PER_TURN,
  mixFit,
  stepContingente,
  type BranchId,
  type DoctrineAxis,
  type GameState,
  type Orders,
} from '../sim/types';
import {
  baseNet,
  CONTINGENTE_UNIT_COST,
  emptyOrders,
  estimatedReservesAfter,
  fiscalMeterEffects,
  fiscalRevenue,
  fiscalSentimentEffects,
  forecastOperationContext,
  nextTaxPolicyFor,
  openingEconomyFor,
  operationCosts,
  requestCommitment,
  reserveBridgeForTurn,
  taxPolicyFor,
  troopUpkeepCost,
  validateOrders,
} from '../sim/engine';
import { MAX_OPERATIONS, OPERATIONS, operationBlockedReason, requirementText } from '../content/era1961/operations';
import { requestsForTurn } from '../content/era1961/requests';
import { TURN_INFO } from '../content/era1961/briefings';
import { ERA1961_SENTIMENTS } from '../content/era1961/sentiments';
import { sfx } from '../audio';
import { Portrait } from './Portrait';
import { RichText } from './RichText';
import { followElement } from './scrollFollow';
import {
  applyWarRoomPreset,
  defaultMix,
  matchWarRoomPreset,
  rebalanceMix,
  WARROOM_PRESETS,
  warRoomPreset,
  type WarRoomPresetId,
} from './warroomMix';
import { useI18n, type I18nKey } from '../i18n';
import { opInLang, requestInLang, requirementTextInLang } from '../content/era1961/en';
import { theatreProfileInLang } from '../content/era1961/enTheatre';
import { theatreProfileFor } from '../content/era1961/theatre';
import {
  exposureForecastFor,
  isExposureBand,
  planSecretCost,
  planTreasuryCost,
  validateOperationPlan,
} from '../sim/theatre';
import { TAX_PRESETS, type FundingSource, type IntelLevel, type OperationPlan, type TaxPolicy, type TaxPreset } from '../sim/types';
import { deriveStrategicMap } from '../sim/strategicMap';
import { MapLauncher, mapBandLabel, THEATRE_IDS, theatreDisplayName } from './StrategicMap';
import { turnInfoInLang } from './turnLabels';
import {
  clearStaleOrdersDrafts,
  loadOrdersDraft,
  type OrdersDraftScope,
} from './ordersDraft';

interface WarRoomProps {
  state: GameState;
  onConfirm: (orders: Orders) => void;
  onOpenTerm: (entryId: string) => void;
  draftScope?: OrdersDraftScope;
  onOrdersChange?: (orders: Orders) => void;
}

const PLAN_ERROR_KEYS: Record<string, I18nKey> = {
  'Fonte de recursos não permitida para esta operação': 'th.planError.funding',
  'Comandante inválido': 'th.planError.commander',
  'Nível de informação inválido': 'th.planError.intel',
  'Operação secreta exige uma cobertura válida': 'th.planError.cover',
  'Fundos reservados insuficientes': 'th.planError.reservados',
  'Apoio estrangeiro indisponível com Internacional abaixo de 35': 'th.planError.estrangeiro',
};

function fmt(n: number): string {
  return Math.round(n).toLocaleString('pt-PT');
}

function signedAmount(n: number): string {
  return `${n < 0 ? '−' : '+'}${fmt(Math.abs(n))}`;
}

function signedDecimal(n: number, lang: 'pt' | 'en'): string {
  const value = Math.abs(n).toLocaleString(lang === 'pt' ? 'pt-PT' : 'en-GB', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${n < 0 ? '−' : '+'}${value}`;
}

export function WarRoom({ state, onConfirm, onOpenTerm, draftScope, onOrdersChange }: WarRoomProps) {
  const { lang, t } = useI18n();
  const planErrorLabel = (reason: string): string => {
    const key = PLAN_ERROR_KEYS[reason];
    return key ? t(key) : reason;
  };
  const [orders, setOrders] = useState<Orders>(() => {
    const restored = draftScope ? loadOrdersDraft(undefined, draftScope, state) : null;
    return { ...(restored ?? emptyOrders()), nextTaxPolicy: restored?.nextTaxPolicy ?? taxPolicyFor(state) };
  });
  const [fineTuneOpen, setFineTuneOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const tabRequestsRef = useRef<HTMLButtonElement>(null);
  const tabForcesRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!draftScope) return;
    clearStaleOrdersDrafts(undefined, draftScope);
  }, [draftScope]);

  useEffect(() => {
    onOrdersChange?.(orders);
  }, [orders, onOrdersChange]);
  const info = turnInfoInLang(TURN_INFO[state.turn], lang);
  const ang = state.theatres.angola;
  const mapModel = useMemo(() => deriveStrategicMap(state), [state]);
  const turnRequests = useMemo(() => requestsForTurn(state.turn), [state.turn]);
  const displayRequests = useMemo(() => turnRequests.map((raw) => ({ raw, ...requestInLang(raw, lang) })), [turnRequests, lang]);
  const answeredCount = turnRequests.filter((r) => Boolean(orders.answers[r.id])).length;
  const errors = validateOrders(state, orders);
  const reservesAfter = estimatedReservesAfter(state, orders);
  const activeTaxPolicy = taxPolicyFor(state);
  const nextTaxPolicy = nextTaxPolicyFor(state, orders);
  const taxChanged =
    activeTaxPolicy.companies !== nextTaxPolicy.companies || activeTaxPolicy.population !== nextTaxPolicy.population;
  const currentRevenue = baseNet(state);
  const councilBaselineRevenue = fiscalRevenue(state.meters.economia, activeTaxPolicy, state.flags);
  const nextRevenue = fiscalRevenue(state.meters.economia, nextTaxPolicy, state.flags);
  const policyRevenueDelta = nextRevenue - councilBaselineRevenue;
  const revenueEconomy = openingEconomyFor(state);
  const fiscalMeters = Object.entries(fiscalMeterEffects(nextTaxPolicy));
  const fiscalSentiments = Object.entries(fiscalSentimentEffects(nextTaxPolicy)).flatMap(([id, value]) => {
    const definition = ERA1961_SENTIMENTS.sentiments.find((sentiment) => sentiment.id === id);
    return definition ? [{ id, value, label: lang === 'pt' ? definition.name : definition.nameEn }] : [];
  });
  const tropasAfter = ang.tropas + orders.contingente;
  const fit = mixFit(orders.ramos, orders.doutrina);
  const fitLabel =
    fit >= 1.05
      ? t('wr.fitExcellent')
      : fit >= 0.9
        ? t('wr.fitGood')
        : fit >= 0.75
          ? t('wr.fitReasonable')
          : t('wr.fitWeak');
  const activePreset = matchWarRoomPreset(orders.ramos, orders.doutrina);
  const committed = requestCommitment(orders);
  const bridge = reserveBridgeForTurn(state, state.turn);
  const showBridge =
    bridge.priorReserves !== null &&
    (bridge.delayedConsequences !== 0 || bridge.sceneDecisions !== 0 || bridge.other !== 0);

  const opsThisTurn = useMemo(
    () => OPERATIONS.filter((o) =>
      (state.turn >= o.fromTurn && state.turn <= o.toTurn) || state.operationProgress[o.id]?.status === 'emCurso',
    ),
    [state.turn, state.operationProgress],
  );

  const goToStep = (next: 1 | 2, focusTab = false) => {
    setStep(next);
    if (focusTab) (next === 1 ? tabRequestsRef : tabForcesRef).current?.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      followElement(document.getElementById(next === 1 ? 'wr-panel-requests' : 'wr-panel-forces'), 'start');
    });
  };

  const onStepKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const next: 1 | 2 = event.key === 'Home' ? 1 : event.key === 'End' ? 2 : step === 1 ? 2 : 1;
    goToStep(next, true);
  };

  const setAnswer = (requestId: string, optionId: string) => {
    setOrders((prev) => ({ ...prev, answers: { ...prev.answers, [requestId]: optionId } }));
  };

  const setTaxPolicy = (sector: keyof TaxPolicy, preset: TaxPreset) => {
    sfx('tick');
    setOrders((prev) => ({
      ...prev,
      nextTaxPolicy: { ...nextTaxPolicyFor(state, prev), [sector]: preset },
    }));
  };

  const setContingente = (delta: number) => {
    setOrders((prev) => ({ ...prev, contingente: stepContingente(prev.contingente, delta) }));
  };

  const setDoctrine = (key: DoctrineAxis, value: number) => {
    setOrders((prev) => ({ ...prev, doutrina: rebalanceMix(prev.doutrina, DOCTRINE_AXES, key, value) }));
  };

  const setRamos = (key: BranchId, value: number) => {
    setOrders((prev) => ({ ...prev, ramos: rebalanceMix(prev.ramos, BRANCH_KEYS, key, value) }));
  };

  const resetDoctrine = () => {
    setOrders((prev) => ({ ...prev, doutrina: defaultMix(DOCTRINE_AXES) }));
  };

  const resetRamos = () => {
    setOrders((prev) => ({ ...prev, ramos: defaultMix(BRANCH_KEYS) }));
  };

  const applyPreset = (id: WarRoomPresetId) => {
    sfx('choose');
    setOrders((prev) => applyWarRoomPreset(prev, warRoomPreset(id)));
  };

  const toggleOp = (id: string) => {
    setOrders((prev) => {
      const currentPlans = prev.opPlans ?? {};
      if (prev.operacoes.includes(id)) {
        const opPlans = { ...currentPlans };
        delete opPlans[id];
        return { ...prev, operacoes: prev.operacoes.filter((x) => x !== id), opPlans };
      }
      if (prev.operacoes.length >= MAX_OPERATIONS) return prev;
      const profile = theatreProfileFor(id);
      const opPlans = { ...currentPlans };
      if (profile) opPlans[id] = profile.historicalPlan;
      return { ...prev, operacoes: [...prev.operacoes, id], opPlans };
    });
  };

  const setPlan = (opId: string, patch: Partial<OperationPlan>) => {
    setOrders((prev) => {
      const profile = theatreProfileFor(opId);
      if (!profile) return prev;
      const current = prev.opPlans?.[opId] ?? profile.historicalPlan;
      return { ...prev, opPlans: { ...(prev.opPlans ?? {}), [opId]: { ...current, ...patch } } };
    });
  };

  const opCostSum = operationCosts(orders);
  const contingenteCost = orders.contingente * CONTINGENTE_UNIT_COST;
  const upkeep = troopUpkeepCost(tropasAfter);
  const remainingCount = turnRequests.length - answeredCount;
  const remainingLabel =
    remainingCount === 0
      ? t('wr.allAnswered')
      : remainingCount === 1
        ? t('wr.remainingOne')
        : lang === 'en'
          ? `${remainingCount} ${t('wr.remaining')}.`
          : `Faltam ${remainingCount} ${t('wr.remaining')}.`;

  return (
    <main id="main-content" tabIndex={-1} className="warroom-screen">
      <div className="briefing-heading">
        <p className="section-eyebrow">{t('wr.eyebrow')} · {info.chapter}</p>
        <h1 className="section-title">{t('wr.title')}</h1>
        {lang === 'en' && <p className="i18n-note" data-testid="en-note">{t('wr.enNote')}</p>}
        <p className="section-sub">
          {info.period} · {opsThisTurn.length > 0 ? t('wr.subOps') : t('wr.subNoOps')}
        </p>
        <MapLauncher state={state} />
      </div>

      <div className="warroom-summary" role="group" aria-label={t('wr.summaryAria')} data-testid="warroom-summary">
        <div className="warroom-summary-item">
          <span className="warroom-summary-label">{t('wr.resAfterShort')}</span>
          <strong className={reservesAfter < 0 ? 'neg' : undefined} data-testid="reserves-after" aria-live="polite" aria-atomic="true">{fmt(reservesAfter)}</strong>
        </div>
        <div className="warroom-summary-item">
          <span className="warroom-summary-label">{t('wr.answered')}</span>
          <strong data-testid="sticky-answered">{answeredCount}/{turnRequests.length}</strong>
        </div>
        <div className="warroom-summary-item">
          <span className="warroom-summary-label">{t('wr.fitShort')}</span>
          <strong data-testid="sticky-fit">{fitLabel} ({(fit * 100).toFixed(0)}%)</strong>
        </div>
        <div className="warroom-summary-item">
          <span className="warroom-summary-label">{t('wr.ops')}</span>
          <strong data-testid="sticky-ops">{orders.operacoes.length}/{MAX_OPERATIONS}</strong>
        </div>
      </div>

      <div className="warroom-steps" role="tablist" aria-label={t('wr.stepsAria')} onKeyDown={onStepKeyDown}>
        <button
          type="button"
          role="tab"
          id="wr-tab-requests"
          className="warroom-step-tab"
          aria-selected={step === 1}
          aria-controls="wr-panel-requests"
          tabIndex={step === 1 ? 0 : -1}
          data-testid="wr-step-1"
          ref={tabRequestsRef}
          onClick={() => goToStep(1)}
        >
          1. {t('wr.stepRequests')}
        </button>
        <button
          type="button"
          role="tab"
          id="wr-tab-forces"
          className="warroom-step-tab"
          aria-selected={step === 2}
          aria-controls="wr-panel-forces"
          tabIndex={step === 2 ? 0 : -1}
          data-testid="wr-step-2"
          ref={tabForcesRef}
          onClick={() => goToStep(2)}
        >
          2. {t('wr.stepForces')}
        </button>
      </div>

      <section
        role="tabpanel"
        id="wr-panel-requests"
        aria-labelledby="wr-tab-requests"
        className="warroom-step"
        hidden={step !== 1}
        data-testid="wr-panel-requests"
      >
        <div className="warroom-col">
          <section className="panel budget-panel" aria-label={t('wr.budgetAria')}>
            <h2 className="panel-title">{t('wr.treasury')}</h2>
            <dl className="budget-list">
              {showBridge && bridge.priorReserves !== null && (
                <>
                  <div className="budget-bridge-line" data-testid="budget-prev-report">
                    <dt>{t('wr.prevReportReserves')}</dt>
                    <dd>{fmt(bridge.priorReserves)}</dd>
                  </div>
                  {bridge.delayedConsequences !== 0 && (
                    <div className="budget-bridge-line" data-testid="budget-delayed-consequences">
                      <dt>{t('wr.delayedConsequences')}</dt>
                      <dd className={bridge.delayedConsequences < 0 ? 'neg' : 'pos'}>
                        {signedAmount(bridge.delayedConsequences)}
                      </dd>
                    </div>
                  )}
                  {bridge.sceneDecisions !== 0 && (
                    <div className="budget-bridge-line" data-testid="budget-scene-decisions">
                      <dt>{t('wr.sceneDecisions')}</dt>
                      <dd className={bridge.sceneDecisions < 0 ? 'neg' : 'pos'}>
                        {signedAmount(bridge.sceneDecisions)}
                      </dd>
                    </div>
                  )}
                  {bridge.other !== 0 && (
                    <div className="budget-bridge-line" data-testid="budget-other-adjustments">
                      <dt>{t('wr.otherAdjustments')}</dt>
                      <dd className={bridge.other < 0 ? 'neg' : 'pos'}>{signedAmount(bridge.other)}</dd>
                    </div>
                  )}
                </>
              )}
              <div><dt>{t('wr.resStart')}</dt><dd>{fmt(state.reservas)}</dd></div>
              <div><dt>{t('wr.net')} ({t('wr.netEconomy')} {Math.round(revenueEconomy)}){state.flags.impostoTransaccoes === true ? t('wr.netIT') : ''}</dt><dd className="pos" data-testid="current-revenue">+{fmt(currentRevenue)}</dd></div>
              <div><dt>{t('wr.budgetAnsweredLabel')} ({answeredCount})</dt><dd className="neg">−{fmt(committed)}</dd></div>
              <div><dt>{t('wr.budgetContingenteLabel')} ({orders.contingente} {t('wr.thousandMen')} × {CONTINGENTE_UNIT_COST})</dt><dd className="neg">−{fmt(contingenteCost)}</dd></div>
              <div><dt>{t('wr.budgetUpkeepLabel')} ({tropasAfter} {t('wr.thousandMenShort')}, {t('wr.progressive')})</dt><dd className="neg">−{fmt(upkeep)}</dd></div>
              {opCostSum > 0 && <div><dt>{t('wr.budgetOpsLabel')} ({orders.operacoes.length})</dt><dd className="neg">−{fmt(opCostSum)}</dd></div>}
              <div className={`budget-total ${reservesAfter < 0 ? 'is-negative' : ''}`}>
                <dt>{t('wr.resAfter')}</dt>
                <dd>{fmt(reservesAfter)}</dd>
              </div>
            </dl>
            <div className="budget-secret" data-testid="budget-secret-funds">
              <div className="budget-secret-row">
                <span>{t('wr.secretAvailable')}</span>
                <strong>{fmt(state.secretFunds)}</strong>
              </div>
              <p className="budget-secret-note">{t('wr.secretNote')}</p>
            </div>
            {reservesAfter < 0 && (
              <p className="warn-line" role="status" aria-live="polite">{t('wr.warnNegative')}</p>
            )}
          </section>

          <details
            className="panel fiscal-policy"
            data-testid="fiscal-policy"
            data-tax-changed={taxChanged}
            data-current-revenue={currentRevenue}
            data-next-revenue={nextRevenue}
            data-policy-delta={policyRevenueDelta}
            data-opening-economy={revenueEconomy}
            data-council-economy={state.meters.economia}
            onToggle={(event) => {
              const panel = event.currentTarget;
              if (panel.open) requestAnimationFrame(() => followElement(panel, 'start'));
            }}
          >
            <summary className="fiscal-summary">
              <span>{t('wr.taxTitle')}</span>
              <strong>
                {t('wr.taxSector.companies')}: {t(`wr.tax.${nextTaxPolicy.companies}` as I18nKey)} ·{' '}
                {t('wr.taxSector.population')}: {t(`wr.tax.${nextTaxPolicy.population}` as I18nKey)}
              </strong>
            </summary>
            <div className="fiscal-policy-body">
              <p className="panel-lead">{t('wr.taxDelay')}</p>
              {(['companies', 'population'] as const).map((sector) => (
                <div className="fiscal-group" key={sector}>
                  <span className="fiscal-group-label" id={`fiscal-${sector}-label`}>{t(`wr.taxSector.${sector}` as I18nKey)}</span>
                  <div className="fiscal-options" role="group" aria-labelledby={`fiscal-${sector}-label`}>
                    {TAX_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`fiscal-option ${nextTaxPolicy[sector] === preset ? 'is-selected' : ''}`}
                        aria-pressed={nextTaxPolicy[sector] === preset}
                        data-testid={`tax-${sector}-${preset}`}
                        onClick={() => setTaxPolicy(sector, preset)}
                      >
                        {t(`wr.tax.${preset}` as I18nKey)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="fiscal-forecast" aria-live="polite" data-testid="fiscal-forecast">
                <p data-testid="fiscal-next-revenue">
                  <strong>{t('wr.taxNextRevenue')}:</strong> {fmt(nextRevenue)} {t('unit.thousandContos')}
                </p>
                <p data-testid="fiscal-policy-delta">
                  <strong>{t('wr.taxPolicyDelta')}:</strong> {signedAmount(policyRevenueDelta)}
                </p>
                <p>{t('wr.taxEstimateNote')}</p>
                {state.flags.impostoTransaccoes === true && <p>{t('wr.taxLegacyIT')}</p>}
                <h3>{t('wr.taxEffects')}</h3>
                {fiscalMeters.length > 0 || fiscalSentiments.length > 0 ? (
                  <ul className="fiscal-effects">
                    {fiscalMeters.map(([key, value]) => (
                      <li key={key} data-fiscal-meter={key}>
                        {t(`m.${key}` as I18nKey)} <strong>{signedDecimal(value, lang)}</strong>
                      </li>
                    ))}
                    {fiscalSentiments.map(({ id, value, label }) => (
                      <li key={id} data-fiscal-sentiment={id}>
                        {label} <strong>{signedDecimal(value, lang)}</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p data-testid="fiscal-no-effects">{t('wr.taxNoEffects')}</p>
                )}
              </div>
            </div>
          </details>

          <section className="panel requests-panel" aria-label={t('wr.requests')}>
            <header className="panel-head">
              <h2 className="panel-title">{t('wr.requests')}</h2>
              <div className={`pool-counter ${answeredCount === turnRequests.length ? 'is-zero' : ''}`}>
                <span>{t('wr.answered')}</span>
                <strong data-testid="requests-answered">
                  {answeredCount}/{turnRequests.length}
                </strong>
              </div>
            </header>
            <p className="panel-lead">{t('wr.requestsLead')}</p>
            <div className="requests-list">
              {displayRequests.map(({ raw: req, request: rq, translated }) => {
                const chosen = orders.answers[req.id];
                return (
                  <article className={`request-card ${chosen ? 'is-answered' : ''}`} key={req.id} data-request-card={req.id}>
                    <div className="request-head">
                      <Portrait id={req.portrait} size="sm" />
                      <div className="request-who">
                        <span className="request-from">{rq.from}</span>
                        <span className="request-role">{rq.role}{lang === 'en' && !translated ? ' · PT' : ''}</span>
                      </div>
                      <span className="request-ask-tag">{t(req.kind === 'verba' ? 'wr.askFunds' : 'wr.askDecision')}</span>
                    </div>
                    <h3 className="request-title">{rq.title}</h3>
                    <p className="request-summary">{rq.summary}</p>
                    <details
                      className="request-letter-details"
                      data-testid={`request-letter-${req.id}`}
                      onToggle={(event) => {
                        const letter = event.currentTarget.querySelector<HTMLElement>('.request-letter');
                        if (event.currentTarget.open && letter) {
                          requestAnimationFrame(() => followElement(letter, 'start'));
                        }
                      }}
                    >
                      <summary className="request-letter-summary">{t('wr.readLetter')}</summary>
                      <div className="request-letter">
                        {rq.letter.map((p, i) => (
                          <p key={i}>
                            <RichText text={p} onTerm={onOpenTerm} />
                          </p>
                        ))}
                      </div>
                    </details>
                    <div className="request-options" role="group" aria-label={`${lang === 'en' ? 'Answer to request' : 'Resposta ao pedido'}: ${rq.title}`}>
                      {rq.options.map((opt) => {
                        const duplicatedCost = opt.cost > 0 && opt.label.includes(String(opt.cost));
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`request-option ${chosen === opt.id ? 'is-selected' : ''}`}
                            onClick={() => {
                              sfx('choose');
                              setAnswer(req.id, opt.id);
                            }}
                            aria-pressed={chosen === opt.id}
                            data-request={req.id}
                            data-option={opt.id}
                          >
                            <strong>{opt.label}</strong>
                            {!duplicatedCost && (
                              <span>
                                {opt.cost > 0 ? `${fmt(opt.cost)} ${t('unit.thousandContos')}` : t('wr.noCost')}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <div className="warroom-step-nav">
            <button
              type="button"
              className="btn-secondary"
              data-testid="wr-next-step"
              onClick={() => goToStep(2, true)}
            >
              {t('wr.nextStep')}
            </button>
          </div>
        </div>
      </section>

      <section
        role="tabpanel"
        id="wr-panel-forces"
        aria-labelledby="wr-tab-forces"
        className="warroom-step"
        hidden={step !== 2}
        data-testid="wr-panel-forces"
      >
        <div className="warroom-grid">
          <div className="warroom-col">
            <section
              className="panel theatres-summary-panel"
              aria-label={t('wr.theatresAria')}
              data-testid="warroom-theatres-summary"
            >
              <h2 className="panel-title">{t('wr.theatresTitle')}</h2>
              <div className="theatres-summary-list">
                {THEATRE_IDS.map((id) => {
                  const view = mapModel.theatres[id];
                  const theatre = state.theatres[id];
                  return (
                    <div
                      className="theatres-summary-row"
                      key={id}
                      data-summary-theatre={id}
                      data-closed={view.frontOpen ? 'false' : 'true'}
                    >
                      <h3>{theatreDisplayName(id, lang, state.turn)}</h3>
                      <dl className="theatres-summary-grid">
                        <div>
                          <dt>{t('br.controlo')}</dt>
                          <dd>
                            <span className="theatres-summary-value">{Math.round(theatre.controlo)}%</span>
                            <span className="theatres-summary-band">
                              {mapBandLabel('estado', view.presence.band, lang)}
                            </span>
                          </dd>
                        </div>
                        <div>
                          <dt>{t('br.guerrilha')}</dt>
                          <dd>
                            {view.frontOpen ? (
                              <>
                                <span className="theatres-summary-value">{Math.round(theatre.guerrilha)}</span>
                                <span className="theatres-summary-band">
                                  {mapBandLabel('guerrilha', view.insurgent.band, lang)}
                                </span>
                              </>
                            ) : (
                              <span className="theatres-summary-band">{t('map.frontClosed')}</span>
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt>{t('br.apoio')}</dt>
                          <dd>
                            <span className="theatres-summary-value">{Math.round(theatre.apoio)}</span>
                            <span className="theatres-summary-band">
                              {mapBandLabel('apoio', view.support.band, lang)}
                            </span>
                          </dd>
                        </div>
                      </dl>
                      {view.coerced && (
                        <p className="map-coercion">
                          <span className="coercion-bars" aria-hidden="true" />
                          <span>{t('map.coercion')}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel angola-panel" aria-label={t('wr.angola')}>
              <header className="panel-head">
                <h2 className="panel-title">{t('wr.angola')}</h2>
                <span className="panel-tag">{t('wr.angolaTag')}</span>
              </header>
              <div className="theatre-stats">
                <div><span>{t('wr.equipment')}</span><strong>{Math.round(ang.equipamento)}</strong></div>
              </div>

              <div className="contingente-row">
                <div className="contingente-info">
                  <h3>{t('wr.contingentTitle')}</h3>
                  <dl className="contingent-breakdown" data-testid="contingent-breakdown">
                    <div>
                      <dt>{t('wr.contingentExistingLabel')}</dt>
                      <dd>{ang.tropas} {t('wr.thousandMenShort')}</dd>
                    </div>
                    <div>
                      <dt>{t('wr.contingentReinforcementLabel')}</dt>
                      <dd>+{orders.contingente} {t('wr.thousandMenShort')}</dd>
                    </div>
                    <div>
                      <dt>{t('wr.contingentTotalLabel')}</dt>
                      <dd>{tropasAfter} {t('wr.thousandMenShort')}</dd>
                    </div>
                  </dl>
                  <p className="contingent-step-note">{t('wr.contingentStepNote')}</p>
                  <p className="contingent-cost-preview" data-testid="contingent-cost-preview">
                    {t('wr.contingentCost')} {CONTINGENTE_UNIT_COST} {t('unit.thousandContos')}{' '}
                    {t('wr.contingentUpkeep')} · {t('wr.contingentSendCost')}: −{fmt(contingenteCost)}{' '}
                    {t('unit.thousandContos')} · {t('wr.budgetUpkeepLabel')}: −{fmt(upkeep)}{' '}
                    {t('unit.thousandContos')}
                  </p>
                </div>
                <div className="stepper stepper-big" role="group" aria-label={t('wr.contingentAria')}>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => {
                      sfx('tick');
                      setContingente(-CONTINGENTE_STEP);
                    }}
                    disabled={orders.contingente <= 0}
                    aria-label={t('wr.decreaseContingent')}
                  >
                    −
                  </button>
                  <span className="stepper-value" data-testid="contingente">
                    +{orders.contingente} {t('wr.thousandMenShort')}
                  </span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => {
                      sfx('tick');
                      setContingente(CONTINGENTE_STEP);
                    }}
                    disabled={orders.contingente >= MAX_CONTINGENTE_PER_TURN}
                    aria-label={t('wr.increaseContingent')}
                  >
                    +
                  </button>
                </div>
              </div>

              <fieldset className="preset-cards" data-testid="warroom-presets">
                <legend className="preset-legend">{t('wr.presetsLegend')}</legend>
                <div className="preset-card-row">
                  {WARROOM_PRESETS.map((preset) => (
                    <label
                      key={preset.id}
                      className={`preset-card ${activePreset === preset.id ? 'is-active' : ''}`}
                      data-testid={`preset-card-${preset.id}`}
                    >
                      <input
                        type="radio"
                        name="wr-preset"
                        value={preset.id}
                        checked={activePreset === preset.id}
                        data-preset={preset.id}
                        onChange={() => applyPreset(preset.id)}
                      />
                      <span className="preset-name">{t(`wr.preset.${preset.id}`)}</span>
                      <span className="preset-desc">{t(`wr.presetDesc.${preset.id}`)}</span>
                    </label>
                  ))}
                </div>
                {activePreset === null && (
                  <p className="preset-custom" data-testid="preset-custom" role="status">
                    {t('wr.presetCustom')}
                  </p>
                )}
              </fieldset>

              <div className="finetune-bar">
                <div className="finetune-copy">
                  {activePreset === 'equilibrado' && <p className="finetune-default">{t('wr.defaultMixNote')}</p>}
                  {fineTuneOpen && <p className="panel-lead small">{t('wr.finetuneLead')}</p>}
                </div>
                <button
                  type="button"
                  className="btn-secondary finetune-toggle"
                  aria-expanded={fineTuneOpen}
                  aria-controls="warroom-finetune"
                  data-testid="warroom-finetune-toggle"
                  onClick={() => {
                    sfx('tick');
                    setFineTuneOpen((open) => !open);
                  }}
                >
                  {fineTuneOpen ? t('wr.finetuneHide') : t('wr.finetuneToggle')}
                </button>
              </div>

              <div id="warroom-finetune" className="mix-region">
                {fineTuneOpen ? (
                  <>
                    <h3 className="subhead">{t('wr.doctrineTitle')}</h3>
                    <p className="panel-lead small">
                      {t('wr.doctrineHelp')}
                    </p>
                    <div className="mix-list">
                      {DOCTRINE_AXES.map((axis) => (
                        <div className="mix-row" key={axis}>
                          <div className="mix-info">
                            <div className="mix-head">
                              <span className="mix-name">{t(`wr.doctrine.${axis}`)}</span>
                              <span className="mix-value" data-doctrine={axis}>
                                {orders.doutrina[axis]}%
                              </span>
                            </div>
                            <span className="mix-hint">{t(`wr.doctrineBlurb.${axis}`)}</span>
                            <span className="alloc-bar" aria-hidden="true">
                              <i style={{ width: `${orders.doutrina[axis]}%` }} />
                            </span>
                            <label className="mix-slider" htmlFor={`doctrine-slider-${axis}`}>
                              <span className="sr-only">{`${t(`wr.doctrine.${axis}`)} — ${t('wr.sliderSuffix')}`}</span>
                              <input
                                id={`doctrine-slider-${axis}`}
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                value={orders.doutrina[axis]}
                                aria-valuetext={`${orders.doutrina[axis]}%`}
                                data-doctrine-slider={axis}
                                onChange={(e) => {
                                  sfx('tick');
                                  setDoctrine(axis, Number(e.target.value));
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="finetune-actions">
                      <button
                        type="button"
                        className="btn-secondary finetune-reset"
                        aria-label={`${t('wr.resetDefault')} — ${t('wr.resetDoctrine')}`}
                        data-testid="doctrine-reset"
                        onClick={() => {
                          sfx('choose');
                          resetDoctrine();
                        }}
                      >
                        {t('wr.resetDefault')}
                      </button>
                    </div>

                    <h3 className="subhead">{t('wr.branchTitle')}</h3>
                    <div className="mix-list">
                      {BRANCH_KEYS.map((b) => (
                        <div className="mix-row" key={b}>
                          <div className="mix-info">
                            <div className="mix-head">
                              <span className="mix-name">{t(`wr.branch.${b}`)}</span>
                              <span className="mix-value" data-branch={b}>
                                {orders.ramos[b]}%
                              </span>
                            </div>
                            <span className="mix-hint">{t(`wr.branchBlurb.${b}`)}</span>
                            <span className="alloc-bar" aria-hidden="true">
                              <i style={{ width: `${orders.ramos[b]}%` }} />
                            </span>
                            <label className="mix-slider" htmlFor={`branch-slider-${b}`}>
                              <span className="sr-only">{`${t(`wr.branch.${b}`)} — ${t('wr.sliderSuffix')}`}</span>
                              <input
                                id={`branch-slider-${b}`}
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                value={orders.ramos[b]}
                                aria-valuetext={`${orders.ramos[b]}%`}
                                data-branch-slider={b}
                                onChange={(e) => {
                                  sfx('tick');
                                  setRamos(b, Number(e.target.value));
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="finetune-actions">
                      <button
                        type="button"
                        className="btn-secondary finetune-reset"
                        aria-label={`${t('wr.resetDefault')} — ${t('wr.resetBranches')}`}
                        data-testid="branch-reset"
                        onClick={() => {
                          sfx('choose');
                          resetRamos();
                        }}
                      >
                        {t('wr.resetDefault')}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="mix-summary" data-testid="mix-summary" role="group" aria-label={t('wr.mixSummaryAria')}>
                    <p className="mix-summary-line">
                      <strong className="mix-summary-title">{t('wr.doctrineTitle')}</strong>
                      {DOCTRINE_AXES.map((axis) => (
                        <span key={axis} className="mix-summary-item">
                          {t(`wr.doctrine.${axis}`)}{' '}
                          <span className="mix-value" data-doctrine={axis}>{orders.doutrina[axis]}%</span>
                        </span>
                      ))}
                    </p>
                    <p className="mix-summary-line">
                      <strong className="mix-summary-title">{t('wr.branchTitle')}</strong>
                      {BRANCH_KEYS.map((b) => (
                        <span key={b} className="mix-summary-item">
                          {t(`wr.branch.${b}`)}{' '}
                          <span className="mix-value" data-branch={b}>{orders.ramos[b]}%</span>
                        </span>
                      ))}
                    </p>
                  </div>
                )}
              </div>
              <p className={`fit-line ${fit >= 0.75 ? 'is-good' : 'is-bad'}`}>
                {t('wr.fitLabel')} <strong>{fitLabel}</strong> ({(fit * 100).toFixed(0)}%) · {t('wr.fitHelp')}
              </p>
            </section>
          </div>

          <div className="warroom-col">
            <section className="panel ops-panel" aria-label={t('wr.ops')}>
              <h2 className="panel-title">{t('wr.ops')}</h2>
              {opsThisTurn.length === 0 ? (
                <p className="panel-lead">{t('wr.opsNone')}</p>
              ) : (
                <div className="ops-list">
                  {opsThisTurn.map((op) => {
                    const loc = opInLang(op, lang);
                    const progress = state.operationProgress[op.id];
                    const blocked = operationBlockedReason(op, state.turn, tropasAfter, state.flags, orders, state.operationProgress);
                    const selected = orders.operacoes.includes(op.id);
                    const maxed = !selected && orders.operacoes.length >= MAX_OPERATIONS;
                    const disabled = !selected && (blocked !== null || maxed);
                    const blockedEn = blocked
                      ? blocked === 'Operação em curso'
                        ? 'Operation in progress'
                        : blocked === 'Já foi lançada'
                          ? 'Already launched'
                          : blocked.replace('Fora do período disponível', 'Outside the available period').replace(/^Requer (.+) mil homens em Angola$/, 'Requires $1k men in Angola').replace(/^Requer (.+)$/, 'Requires $1')
                      : blocked;
                    const statusNote = progress?.status === 'emCurso'
                      ? lang === 'en'
                        ? 'In progress — further phases are automatic; no new authorisation or payment.'
                        : 'Em curso — as fases seguintes são automáticas; não requer nova autorização nem pagamento.'
                      : op.oneShot && progress?.status === 'concluida'
                        ? lang === 'en'
                          ? 'Concluded — cannot be repeated.'
                          : 'Concluída — não pode ser repetida.'
                        : !blocked && progress?.status === 'concluida'
                          ? lang === 'en'
                            ? 'Available to renew — new authorisation and cost.'
                            : 'Disponível para renovar — nova autorização e custo.'
                          : null;
                    return (
                      <button
                        key={op.id}
                        type="button"
                        className={`op-card ${selected ? 'is-selected' : ''}`}
                        onClick={() => {
                          sfx('stamp');
                          toggleOp(op.id);
                        }}
                        disabled={disabled}
                        aria-pressed={selected}
                        data-op={op.id}
                      >
                        <div className="op-head">
                          <strong>{loc.name}</strong>
                          <span className="op-cost">{op.cost} {lang === 'en' ? 'thousand contos' : 'milhares de contos'}</span>
                        </div>
                        <p>{loc.blurb}</p>
                        <span className="op-req">{lang === 'en' ? 'Requirements' : 'Requisitos'}: {requirementTextInLang(op, lang, requirementText)}</span>
                        <span className="op-note">
                          {statusNote ?? (lang === 'en'
                            ? blocked
                              ? `Unavailable: ${blockedEn}.`
                              : selected
                                ? 'Authorised — click to withdraw.'
                                : maxed
                                  ? `Limit of ${MAX_OPERATIONS} operations per quarter reached.`
                                  : 'Available.'
                            : blocked
                              ? `Indisponível: ${blocked}.`
                              : selected
                                ? 'Autorizada — clique para retirar.'
                                : maxed
                                  ? `Limite de ${MAX_OPERATIONS} operações por trimestre atingido.`
                                  : 'Disponível.')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {orders.operacoes.map((opId) => {
                const forecast = forecastOperationContext(state, orders, opId);
                if (!forecast) return null;
                const { profile, op, plan, scored, risk } = forecast;
                const profileText = theatreProfileInLang(profile, lang).profile;
                const forecastKey: I18nKey =
                  scored.grade === 'sucesso' || scored.grade === 'excepcional'
                    ? 'th.forecast.solid'
                    : scored.grade === 'historico'
                      ? 'th.forecast.uncertain'
                      : 'th.forecast.weak';
                const exposureForecast = exposureForecastFor(profile, plan, scored.grade, risk);
                const forcedExposure = exposureForecast.kind === 'forced' ? exposureForecast.reason : null;
                const riskKey = `th.risk.${isExposureBand(risk)}` as I18nKey;
                const treasury = planTreasuryCost(op.cost, profile, plan);
                const secret = planSecretCost(op.cost, profile, plan);
                const validation = {
                  secretFunds: state.secretFunds,
                  internacional: state.meters.internacional,
                  opCost: op.cost,
                };
                const planError = validateOperationPlan(profile, plan, validation);
                return (
                  <div className="op-plan-panel" data-plan-panel={opId} key={opId}>
                    <h3 className="op-plan-title">
                      {t('th.plan')} — {opInLang(op, lang).name}
                    </h3>
                    {profile.secrecy === 'secreta' && (
                      <p className="op-plan-secrecy">
                        {lang === 'en'
                          ? 'Secret operation: no public credit; requires a cover story and carries exposure risk.'
                          : 'Operação secreta: sem crédito público; exige cobertura e tem risco de exposição.'}
                      </p>
                    )}
                    <div className="plan-group">
                      <span className="plan-group-label" id={`plan-${opId}-funding-label`}>{t('th.funding')}</span>
                      <div className="plan-options" role="group" aria-labelledby={`plan-${opId}-funding-label`}>
                        {profile.fundingAllowed.map((f) => {
                          const reason = validateOperationPlan(
                            profile,
                            { ...plan, funding: f as FundingSource },
                            validation,
                          );
                          return (
                            <button
                              key={f}
                              type="button"
                              className={`plan-option ${plan.funding === f ? 'is-selected' : ''}`}
                              aria-pressed={plan.funding === f}
                              data-plan-funding={f}
                              disabled={reason !== null}
                              onClick={() => {
                                sfx('tick');
                                setPlan(opId, { funding: f as FundingSource });
                              }}
                            >
                              {t(`th.funding.${f}` as I18nKey)}
                              <small>
                                {t(`th.fundingNote.${f}` as I18nKey)}
                                {reason ? ` · ${t('th.optionUnavailable')}: ${planErrorLabel(reason)}` : ''}
                              </small>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="plan-group">
                      <span className="plan-group-label" id={`plan-${opId}-commander-label`}>{t('th.commander')}</span>
                      <div className="plan-options" role="group" aria-labelledby={`plan-${opId}-commander-label`}>
                        {profileText.commanders.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            className={`plan-option ${plan.commander === c.id ? 'is-selected' : ''}`}
                            aria-pressed={plan.commander === c.id}
                            data-plan-commander={c.id}
                            onClick={() => {
                              sfx('tick');
                              setPlan(opId, { commander: c.id });
                            }}
                          >
                            {c.name}
                            <small>{c.note}</small>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="plan-group">
                      <span className="plan-group-label" id={`plan-${opId}-intel-label`}>{t('th.intel')}</span>
                      <div className="plan-options" role="group" aria-labelledby={`plan-${opId}-intel-label`}>
                        {(['minima', 'normal', 'reforcada'] as IntelLevel[]).map((level) => (
                          <button
                            key={level}
                            type="button"
                            className={`plan-option ${plan.intel === level ? 'is-selected' : ''}`}
                            aria-pressed={plan.intel === level}
                            data-plan-intel={level}
                            onClick={() => {
                              sfx('tick');
                              setPlan(opId, { intel: level });
                            }}
                          >
                            {t(`th.intel.${level}` as I18nKey)}
                            <small>{t(`th.intelNote.${level}` as I18nKey)}</small>
                          </button>
                        ))}
                      </div>
                    </div>
                    {profile.secrecy === 'secreta' && profileText.exposure && (
                      <div className="plan-group">
                        <span className="plan-group-label" id={`plan-${opId}-cover-label`}>{t('th.cover')}</span>
                        <div className="plan-options" role="group" aria-labelledby={`plan-${opId}-cover-label`}>
                          {profileText.exposure.coverOptions.map((c) => {
                            const reason = validateOperationPlan(profile, { ...plan, cover: c.id }, validation);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                className={`plan-option ${plan.cover === c.id ? 'is-selected' : ''}`}
                                aria-pressed={plan.cover === c.id}
                                data-plan-cover={c.id}
                                disabled={reason !== null}
                                onClick={() => {
                                  sfx('tick');
                                  setPlan(opId, { cover: c.id });
                                }}
                              >
                                {c.label}
                                <small>
                                  {c.note}
                                  {reason ? ` · ${t('th.optionUnavailable')}: ${planErrorLabel(reason)}` : ''}
                                </small>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {planError && (
                      <p className="warn-line op-plan-error" data-testid="plan-error" data-plan-error={opId}>
                        {t('th.planError')}: {planErrorLabel(planError)}
                      </p>
                    )}
                    <p className="plan-summary">
                      <strong>{t('th.forecast')}:</strong> {t(forecastKey)}
                      {profile.secrecy === 'secreta' && exposureForecast.kind !== 'never' && (
                        <>
                          {' · '}
                          <strong>{t('th.risk')}:</strong> {t(riskKey)}
                        </>
                      )}
                      {forcedExposure && (
                        <>
                          {' · '}
                          <strong data-testid={`forced-exposure-${opId}`} data-forced-exposure={forcedExposure}>
                            {t(`th.forcedExposure.${forcedExposure}` as I18nKey)}
                          </strong>
                        </>
                      )}
                      {exposureForecast.kind === 'deferred' && (
                        <>
                          {' · '}
                          <strong data-testid={`deferred-exposure-${opId}`} data-deferred-exposure={exposureForecast.leakTurn}>
                            {t('th.exposureDeferred')} {exposureForecast.leakTurn}
                          </strong>
                        </>
                      )}
                      {profile.secrecy === 'secreta' && exposureForecast.kind === 'never' && (
                        <>
                          {' · '}
                          <strong data-testid={`no-exposure-${opId}`}>{t('th.exposureNever')}</strong>
                        </>
                      )}
                      {' · '}
                      <strong>{t('th.treasuryCost')}:</strong> {treasury} {t('unit.thousandContos')}
                      {secret > 0 && (
                        <>
                          {' · '}
                          <strong>{t('th.secretFunds')}:</strong> {secret} {t('unit.thousandContos')}
                        </>
                      )}
                    </p>
                  </div>
                );
              })}
              <p className="panel-foot">
                {t(state.turn >= 11 ? 'wr.foot2' : state.turn >= 6 ? 'wr.foot1' : 'wr.foot0')}
                {opsThisTurn.length > 0 ? ` ${t('wr.footMax')}` : ''}
              </p>
            </section>

            <div className="warroom-step-nav">
              <button
                type="button"
                className="btn-secondary"
                data-testid="wr-prev-step"
                onClick={() => goToStep(1, true)}
              >
                {t('wr.prevStep')}
              </button>
            </div>

            <div className="warroom-actions">
              {errors.length > 0 && (
                <div className="warn-line warroom-errors" role="status" aria-live="polite" data-testid="wr-errors">
                  <p>{errors[0]}</p>
                  {errors.length > 1 && (
                    <details className="warroom-errors-more">
                      <summary>{lang === 'en' ? `And ${errors.length - 1} more` : `E mais ${errors.length - 1}`}</summary>
                      <ul>
                        {errors.slice(1).map((error, i) => (
                          <li key={i}>{error}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              )}
              <p className="resolve-status" data-testid="resolve-status" role="status" aria-live="polite">{remainingLabel}</p>
              <button
                type="button"
                className="btn-primary btn-large btn-wide"
                disabled={errors.length > 0}
                onClick={() => onConfirm(orders)}
                data-action="resolve"
              >
                {t('wr.resolve')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
