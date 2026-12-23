import { useEffect, useRef, useState } from 'react';
import { METER_KEYS, type GameState, type TheatreId } from '../sim/types';
import { PREC_START_TURN } from '../sim/engine';
import { useI18n, type I18nKey } from '../i18n';
import { JOURNAL_PANEL_ID, buildJournalTurns, journalSentiments, journalTheatreName, meterBand } from './journalData';
import { SentimentDetail } from './SentimentDetail';

const JOURNAL_DESKTOP_QUERY = '(min-width: 1400px)';
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
const THEATRE_IDS: TheatreId[] = ['angola', 'guine', 'mocambique'];

interface JournalProps {
  state: GameState;
  onClose: () => void;
}

function useDesktopJournal(): boolean {
  const [desktop, setDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(JOURNAL_DESKTOP_QUERY).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(JOURNAL_DESKTOP_QUERY);
    const onChange = () => setDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return desktop;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('pt-PT');
}

function signed(n: number): string {
  const v = Math.round(n);
  if (v === 0) return '0';
  return `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
}

/**
 * Toggleable decisions journal: current standings alongside the main content on wide
 * desktop (complementary, non-modal) and a focus-managed overlay drawer on narrower screens.
 */
export function Journal({ state, onClose }: JournalProps) {
  const { lang, t } = useI18n();
  const overlay = !useDesktopJournal();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const panel = panelRef.current;
    const previous = document.activeElement as HTMLElement | null;
    if (!overlay) {
      return () => {
        const active = document.activeElement;
        if (previous?.isConnected && previous !== document.body && (active === document.body || (panel && active && panel.contains(active)))) {
          previous.focus({ preventScroll: true });
        }
      };
    }
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('.modal-backdrop')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getAttribute('aria-hidden') !== 'true' && (el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement),
      );
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const idx = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey) {
        if (idx <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        }
      } else if (idx === -1 || idx === items.length - 1) {
        e.preventDefault();
        items[0].focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [overlay]);

  const isPrec = state.turn >= PREC_START_TURN;
  const turns = buildJournalTurns(state, lang);
  const operationNameFallback =
    lang === 'en' && turns.some((turn) => turn.operations.some((operation) => operation.nameEnFallback));
  const sentiments = journalSentiments(state, lang);
  const bandKey: Record<ReturnType<typeof meterBand>, I18nKey> = {
    high: 'jr.bandHigh',
    mid: 'jr.bandMid',
    low: 'jr.bandLow',
  };

  return (
    <>
      {overlay && <div className="journal-backdrop" aria-hidden="true" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} />}
      <aside
        id={JOURNAL_PANEL_ID}
        ref={panelRef}
        className={`journal-panel ${overlay ? 'is-overlay' : 'is-rail'}`}
        data-testid="journal-panel"
        role={overlay ? 'dialog' : 'complementary'}
        aria-modal={overlay ? 'true' : undefined}
        aria-labelledby="journal-title"
        tabIndex={-1}
      >
        <header className="journal-head">
          <h2 id="journal-title" className="journal-title">
            {t('jr.title')}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="btn-ghost-dark journal-close"
            onClick={onClose}
            aria-label={t('jr.close')}
            data-testid="journal-close"
          >
            {lang === 'en' ? 'Close ✕' : 'Fechar ✕'}
          </button>
        </header>

        <div className="journal-body">
          {operationNameFallback && (
            <p className="i18n-note" data-testid="en-note">{t('th.enNote')}</p>
          )}
          <section className="journal-section" aria-labelledby="journal-standings-title">
            <h3 className="journal-section-title" id="journal-standings-title">
              {t('jr.standings')}
            </h3>

            <h4 className="journal-subtitle">{t('jr.meters')}</h4>
            <ul className="journal-meter-list">
              {METER_KEYS.map((key) => {
                const value = Math.round(state.meters[key]);
                const clamped = Math.max(0, Math.min(100, value));
                return (
                  <li className={`journal-meter is-${meterBand(value)}`} key={key} data-journal-meter={key}>
                    <span className="journal-meter-label">{t(`m.${key}` as I18nKey)}</span>
                    <strong className="journal-meter-value">{value}</strong>
                    <span className="journal-meter-band">{t(bandKey[meterBand(value)])}</span>
                    <span className="journal-bar" aria-hidden="true">
                      <i style={{ width: `${clamped}%` }} />
                    </span>
                  </li>
                );
              })}
            </ul>

            {(!isPrec || state.secretFunds > 0) && (
              <dl className="journal-facts">
                {!isPrec && (
                  <div>
                    <dt>{t('jr.treasury')}</dt>
                    <dd>
                      {fmt(state.reservas)} <small>{t('unit.thousandContos')}</small>
                    </dd>
                  </div>
                )}
                {state.secretFunds > 0 && (
                  <div>
                    <dt>{t('jr.secretFunds')}</dt>
                    <dd>
                      {fmt(state.secretFunds)} <small>{t('unit.thousandContos')}</small>
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <h4 className="journal-subtitle">{t('jr.theatres')}</h4>
            <div className="journal-theatres">
              {THEATRE_IDS.map((id) => {
                const theatre = state.theatres[id];
                return (
                  <div className="journal-theatre" key={id} data-journal-theatre={id}>
                    <h5>{journalTheatreName(id, lang, state.turn)}</h5>
                    <dl>
                      <div>
                        <dt>{t('br.controlo')}</dt>
                        <dd>{Math.round(theatre.controlo)}%</dd>
                      </div>
                      <div>
                        <dt>{t('br.guerrilha')}</dt>
                        <dd>{Math.round(theatre.guerrilha)}</dd>
                      </div>
                      <div>
                        <dt>{t('br.apoio')}</dt>
                        <dd>{Math.round(theatre.apoio)}</dd>
                      </div>
                      <div>
                        <dt>{t('br.tropas')}</dt>
                        <dd>
                          {Math.round(theatre.tropas)} {t('rp.troopsUnit')}
                        </dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>

            <h4 className="journal-subtitle">{t('jr.sentiments')}</h4>
            <ul className="journal-sentiment-list">
              {sentiments.map((row) => (
                <li className="journal-sentiment" key={row.id} data-journal-sentiment={row.id}>
                  <div className="journal-sentiment-head">
                    <span>{row.name}</span>
                    <strong>
                      {row.bandLabel} · {row.value}
                    </strong>
                  </div>
                  <span className="journal-bar" aria-hidden="true">
                    <i style={{ width: `${Math.max(0, Math.min(100, row.value))}%` }} />
                  </span>
                  <SentimentDetail name={row.name} blurb={row.blurb} />
                </li>
              ))}
            </ul>
          </section>

          <section className="journal-section" aria-labelledby="journal-history-title">
            <h3 className="journal-section-title" id="journal-history-title">
              {t('jr.history')}
            </h3>
            {turns.length === 0 ? (
              <p className="journal-empty" data-testid="journal-empty">
                {t('jr.empty')}
              </p>
            ) : (
              <div className="journal-turns">
                {turns.map((turn) => {
                  const turnIsPrec = turn.turn >= PREC_START_TURN;
                  const impact = turn.impact;
                  const hasImpact =
                    impact.meters.length > 0 || (!turnIsPrec && impact.reservas !== 0) || impact.angola !== null;
                  return (
                    <article className="journal-turn" key={turn.turn} data-journal-turn={turn.turn}>
                      <header className="journal-turn-head">
                        <h4>
                          {turn.periodLabel ||
                            (turn.turn < 0 ? t('jr.prologue') : `${t('jr.turn')} ${turn.turn}`)}
                        </h4>
                      </header>

                      {(turn.scenes.length > 0 || turn.requests.length > 0 || turn.operations.length > 0) && (
                        <ul className="journal-decisions">
                          {turn.scenes.map((entry, i) => (
                            <li key={`scene-${i}`} data-journal-scene={entry.title}>
                              <span className="journal-tag">{t('jr.scene')}</span>
                              <strong>{entry.title}</strong>
                              <em>{entry.choiceLabel}</em>
                            </li>
                          ))}
                          {turn.requests.map((entry) => (
                            <li key={`req-${entry.requestId}`} data-journal-request={entry.requestId}>
                              <span className="journal-tag">{t('jr.request')}</span>
                              <strong>{entry.title}</strong>
                              <em>
                                {entry.choiceLabel}
                                {entry.cost > 0 ? ` · ${fmt(entry.cost)} ${t('unit.thousandContos')}` : ''}
                              </em>
                            </li>
                          ))}
                          {turn.operations.map((entry) => (
                            <li key={`op-${entry.opId}`} data-journal-operation={entry.opId}>
                              <span className="journal-tag">{t('jr.operation')}</span>
                              <strong>{entry.name}</strong>
                              <em>
                                {entry.phaseLabel} · {entry.statusLabel} · {entry.gradeLabel}
                                {entry.exposed ? ` · ${t('th.exposedShort')}` : ''}
                                {entry.alternateHistory ? ` · ${t('th.alt')}` : ''}
                              </em>
                            </li>
                          ))}
                        </ul>
                      )}

                      {turn.hasReport && (
                        <div className="journal-impact">
                          <h5>{t('jr.impact')}</h5>
                          {hasImpact ? (
                            <ul className="journal-deltas">
                              {impact.meters.map(({ key, delta }) => (
                                <li
                                  key={key}
                                  className={`journal-delta ${delta > 0 ? 'is-pos' : 'is-neg'}`}
                                  data-journal-delta={key}
                                >
                                  <span>{t(`m.${key}` as I18nKey)}</span>
                                  <strong>{signed(delta)}</strong>
                                </li>
                              ))}
                              {!turnIsPrec && impact.reservas !== 0 && (
                                <li className={`journal-delta ${impact.reservas > 0 ? 'is-pos' : 'is-neg'}`} data-journal-delta="reservas">
                                  <span>{t('jr.treasury')}</span>
                                  <strong>{signed(impact.reservas)}</strong>
                                </li>
                              )}
                              {impact.angola && (
                                <>
                                  <li className={`journal-delta ${impact.angola.controlo >= 0 ? 'is-pos' : 'is-neg'}`} data-journal-delta="angola-controlo">
                                    <span>
                                      {t('br.controlo')} · {journalTheatreName('angola', lang, turn.turn)}
                                    </span>
                                    <strong>{signed(impact.angola.controlo)}</strong>
                                  </li>
                                  <li className={`journal-delta ${impact.angola.guerrilha <= 0 ? 'is-pos' : 'is-neg'}`} data-journal-delta="angola-guerrilha">
                                    <span>
                                      {t('br.guerrilha')} · {journalTheatreName('angola', lang, turn.turn)}
                                    </span>
                                    <strong>{signed(impact.angola.guerrilha)}</strong>
                                  </li>
                                  <li className={`journal-delta ${impact.angola.apoio >= 0 ? 'is-pos' : 'is-neg'}`} data-journal-delta="angola-apoio">
                                    <span>
                                      {t('br.apoio')} · {journalTheatreName('angola', lang, turn.turn)}
                                    </span>
                                    <strong>{signed(impact.angola.apoio)}</strong>
                                  </li>
                                </>
                              )}
                            </ul>
                          ) : (
                            <p className="journal-noimpact">{t('jr.noImpact')}</p>
                          )}
                          {turn.warnings.length > 0 && (
                            <details className="journal-warnings">
                              <summary>
                                {t('jr.warnings')} ({turn.warnings.length})
                              </summary>
                              <ul>
                                {turn.warnings.map((warning, i) => (
                                  <li key={i}>{warning}</li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </aside>
    </>
  );
}
