import { useEffect, useMemo, useState } from 'react';
import type { GameState, Orders } from '../sim/types';
import { emptyOrders, precRequestOptionError, validateOrders } from '../sim/engine';
import { requestsForTurn } from '../content/era1961/requests';
import { TURN_INFO } from '../content/era1961/briefings';
import { requestInLang } from '../content/era1961/en';
import { ERA1974_SENTIMENTS } from '../content/era1974/sentiments';
import { SENTIMENT_BANDS, sentimentBand } from '../sim/sentiments';
import { useI18n } from '../i18n';
import { Portrait } from './Portrait';
import { RichText } from './RichText';
import { sfx } from '../audio';
import { MapLauncher } from './StrategicMap';
import { turnInfoInLang } from './turnLabels';
import { SentimentDetail } from './SentimentDetail';
import { clearStaleOrdersDrafts, loadOrdersDraft, type OrdersDraftScope } from './ordersDraft';

interface PrecCouncilProps {
  state: GameState;
  onConfirm: (orders: Orders) => void;
  onOpenTerm: (entryId: string) => void;
  draftScope?: OrdersDraftScope;
  onOrdersChange?: (orders: Orders) => void;
}

export function PrecCouncil({ state, onConfirm, onOpenTerm, draftScope, onOrdersChange }: PrecCouncilProps) {
  const { lang, t } = useI18n();
  const [orders, setOrders] = useState<Orders>(() =>
    draftScope ? loadOrdersDraft(undefined, draftScope, state) ?? emptyOrders() : emptyOrders(),
  );

  useEffect(() => {
    if (!draftScope) return;
    clearStaleOrdersDrafts(undefined, draftScope);
  }, [draftScope]);

  useEffect(() => {
    onOrdersChange?.(orders);
  }, [orders, onOrdersChange]);

  const info = turnInfoInLang(TURN_INFO[state.turn], lang);
  const turnRequests = useMemo(() => requestsForTurn(state.turn), [state.turn]);
  const displayRequests = useMemo(
    () => turnRequests.map((raw) => ({ raw, ...requestInLang(raw, lang) })),
    [turnRequests, lang],
  );
  const answeredCount = turnRequests.filter((r) => Boolean(orders.answers[r.id])).length;
  const errors = validateOrders(state, orders);
  const remainingCount = turnRequests.length - answeredCount;
  const remainingLabel =
    remainingCount === 0
      ? t('wr.allAnswered')
      : remainingCount === 1
        ? t('wr.remainingOne')
        : lang === 'en'
          ? `${remainingCount} ${t('wr.remaining')}.`
          : `Faltam ${remainingCount} ${t('wr.remaining')}.`;
  const rows = ERA1974_SENTIMENTS.sentiments.map((def) => {
    const value = Math.round(state.sentiments[def.id] ?? def.start);
    const band = sentimentBand(value);
    return {
      id: def.id,
      name: lang === 'en' ? def.nameEn : def.name,
      blurb: lang === 'en' ? def.blurbEn : def.blurb,
      value,
      bandLabel: lang === 'en' ? SENTIMENT_BANDS[band].en : SENTIMENT_BANDS[band].pt,
    };
  });

  const setAnswer = (requestId: string, optionId: string) => {
    setOrders((prev) => ({ ...prev, answers: { ...prev.answers, [requestId]: optionId } }));
  };

  return (
    <main id="main-content" tabIndex={-1} className="warroom-screen prec-room">
      <div className="briefing-heading">
        <p className="section-eyebrow">
          {t('wr.precEyebrow')} · {info.chapter}
        </p>
        <h1 className="section-title">{t('wr.precTitle')}</h1>
        {lang === 'en' && (
          <p className="i18n-note" data-testid="en-note">
            {t('wr.enNote')}
          </p>
        )}
        <p className="section-sub">
          {info.period} · {t('wr.precLead')}
        </p>
        <MapLauncher state={state} />
      </div>

      <div className="warroom-grid">
        <div className="warroom-col">
          <section className="panel requests-panel" aria-label={t('wr.precRequests')}>
            <header className="panel-head">
              <h2 className="panel-title">{t('wr.precRequests')}</h2>
              <div className={`pool-counter ${answeredCount === turnRequests.length ? 'is-zero' : ''}`}>
                <span>{t('wr.answered')}</span>
                <strong data-testid="requests-answered">
                  {answeredCount}/{turnRequests.length}
                </strong>
              </div>
            </header>
            <p className="panel-lead">{t('wr.precLead')}</p>
            <div className="requests-list">
              {displayRequests.map(({ raw: req, request: rq, translated }) => {
                const chosen = orders.answers[req.id];
                return (
                  <article className={`request-card ${chosen ? 'is-answered' : ''}`} key={req.id} data-request-card={req.id}>
                    <div className="request-head">
                      <Portrait id={req.portrait} size="sm" />
                      <div className="request-who">
                        <span className="request-from">{rq.from}</span>
                        <span className="request-role">
                          {rq.role}
                          {lang === 'en' && !translated ? ' · PT' : ''}
                        </span>
                      </div>
                      <span className="request-ask-tag">{t('wr.political')}</span>
                    </div>
                    <h3 className="request-title">{rq.title}</h3>
                    <p className="request-summary">{rq.summary}</p>
                    <div className="request-letter">
                      {rq.letter.map((p, i) => (
                        <p key={i}>
                          <RichText text={p} onTerm={onOpenTerm} />
                        </p>
                      ))}
                    </div>
                    <div
                      className="request-options"
                      role="group"
                      aria-label={`${lang === 'en' ? 'Decision' : 'Decisão'}: ${rq.title}`}
                    >
                      {rq.options.map((opt) => {
                        const conflict = precRequestOptionError(state, orders, req.id, opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`request-option ${chosen === opt.id ? 'is-selected' : ''}`}
                            disabled={conflict !== null}
                            onClick={() => {
                              if (conflict) return;
                              sfx('choose');
                              setAnswer(req.id, opt.id);
                            }}
                            aria-pressed={chosen === opt.id}
                            data-request={req.id}
                            data-option={opt.id}
                            data-conflict={conflict ? 'true' : undefined}
                          >
                            <strong>{opt.label}</strong>
                            <span>{conflict ?? t('wr.political')}</span>
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        <div className="warroom-col">
          <section className="panel budget-panel" aria-label={t('br.sentiments')}>
            <h2 className="panel-title">{t('br.sentiments')}</h2>
            <ul className="sentiment-list">
              {rows.map((r) => (
                <li key={r.id} className="sentiment-row" data-sentiment={r.id} data-band={sentimentBand(r.value)}>
                  <div className="sentiment-head">
                    <span className="sentiment-name">{r.name}</span>
                    <span className="sentiment-band">
                      {r.bandLabel} · {r.value}
                    </span>
                  </div>
                  <div className="sentiment-bar" aria-hidden="true">
                    <span style={{ width: `${r.value}%` }} />
                  </div>
                  <SentimentDetail name={r.name} blurb={r.blurb} />
                </li>
              ))}
            </ul>
          </section>
          <div className="warroom-actions">
            {errors.length > 0 && <p className="warn-line" role="status" aria-live="polite">{errors[0]}</p>}
            <p className="resolve-status" data-testid="resolve-status" role="status" aria-live="polite">{remainingLabel}</p>
            <button
              type="button"
              className="btn-primary btn-large btn-wide"
              disabled={errors.length > 0}
              onClick={() => onConfirm(orders)}
              data-action="resolve"
            >
              {t('wr.precResolve')}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
