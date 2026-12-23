import { useMemo } from 'react';
import type { GameState, OperationDef, Orders } from '../sim/types';
import { PREC_START_TURN, guidedOrdersFor, precRequestOptionError, validateOrders } from '../sim/engine';
import { requestsForTurn } from '../content/era1961/requests';
import { OPERATIONS } from '../content/era1961/operations';
import { opInLang, requestInLang } from '../content/era1961/en';
import { TURN_INFO } from '../content/era1961/briefings';
import { useI18n } from '../i18n';
import { MapLauncher } from './StrategicMap';
import { turnInfoInLang } from './turnLabels';

interface GuidedCouncilProps {
  state: GameState;
  onConfirm: (orders: Orders) => void;
}

export function GuidedCouncil({ state, onConfirm }: GuidedCouncilProps) {
  const { lang, t } = useI18n();
  const info = turnInfoInLang(TURN_INFO[state.turn], lang);
  const isPrec = state.turn >= PREC_START_TURN;
  const orders = useMemo(() => guidedOrdersFor(state), [state]);
  const errors = useMemo(() => validateOrders(state, orders), [state, orders]);
  const decisions = useMemo(
    () =>
      requestsForTurn(state.turn).map((raw) => {
        const loc = requestInLang(raw, lang);
        const chosenId = orders.answers[raw.id] ?? '';
        const chosen = loc.request.options.find((o) => o.id === chosenId);
        const conflict = chosenId ? precRequestOptionError(state, orders, raw.id, chosenId) : null;
        return {
          id: raw.id,
          from: loc.request.from,
          title: loc.request.title,
          chosenId,
          choiceLabel: chosen?.label ?? chosenId,
          conflict,
        };
      }),
    [state, lang, orders],
  );
  const launchedOps = useMemo(() => {
    const found = orders.operacoes
      .map((id) => OPERATIONS.find((o) => o.id === id))
      .filter((o): o is OperationDef => Boolean(o));
    return found.map((op) => opInLang(op, lang));
  }, [orders, lang]);
  const operationCopyFallback = launchedOps.some((op) => !op.translated);

  return (
    <main id="main-content" tabIndex={-1} className="warroom-screen guided-council" data-testid="guided-council">
      <div className="briefing-heading">
        <p className="section-eyebrow">
          {isPrec ? t('gd.precEyebrow') : t('gd.eyebrow')} · {info.chapter}
        </p>
        <h1 className="section-title">{t('gd.title')}</h1>
        <p className="section-sub">
          {info.period} · {t('gd.sub')}
        </p>
        <p className="guided-note" role="note" data-testid="guided-council-note">
          {t('gd.note')}
        </p>
        {lang === 'en' && (errors.length > 0 || decisions.some((d) => d.conflict) || operationCopyFallback) && (
          <p className="i18n-note" data-testid="en-note">{t('wr.enNote')}</p>
        )}
        <MapLauncher state={state} />
      </div>

      <div className="guided-council-grid">
        <div className="guided-col">
          <section className="panel guided-decisions-panel" aria-label={isPrec ? t('gd.decisionsPrec') : t('gd.decisionsLegacy')}>
            <h2 className="panel-title">{isPrec ? t('gd.decisionsPrec') : t('gd.decisionsLegacy')}</h2>
            {decisions.length === 0 ? (
              <p className="panel-lead">{t('gd.noRequests')}</p>
            ) : (
              <ol className="guided-decisions-list">
                {decisions.map((d) => (
                  <li key={d.id} className="guided-decision-row" data-guided-request={d.id} data-guided-option={d.chosenId}>
                    <span className="request-from">{d.from}</span>
                    <h3 className="request-title">{d.title}</h3>
                    <p className="guided-decision-choice">
                      <span>{t('gd.historyDecision')}</span>
                      <strong>{d.choiceLabel}</strong>
                    </p>
                    {d.conflict && (
                      <p className="warn-line" role="alert" data-guided-conflict={d.id}>
                        {d.conflict}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>

          {launchedOps.length > 0 && (
            <section className="panel guided-ops-panel" aria-label={t('gd.opsTitle')} data-testid="guided-ops">
              <h2 className="panel-title">{t('gd.opsTitle')}</h2>
              <ul className="guided-ops-list">
                {launchedOps.map((op) => (
                  <li key={op.op.id} data-guided-op={op.op.id}>
                    <strong>{op.name}</strong>
                    <span>{op.blurb}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="guided-col">
          <section className="panel guided-explain-panel" aria-label={t('gd.title')}>
            <p className="panel-lead" id="guided-explain">
              {t('gd.explain')}
            </p>
            {errors.length > 0 && (
              <p className="warn-line" role="alert" data-testid="guided-error">
                {errors[0]}
              </p>
            )}
            <div className="guided-actions">
              <button
                type="button"
                className="btn-primary btn-large btn-wide"
                disabled={errors.length > 0}
                onClick={() => onConfirm(orders)}
                data-action="guided-resolve"
                aria-describedby="guided-explain"
              >
                {isPrec ? t('gd.resolvePrec') : t('gd.resolve')}
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
