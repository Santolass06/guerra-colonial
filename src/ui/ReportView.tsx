import { useMemo } from 'react';
import type { GameState, TurnReport } from '../sim/types';
import { METER_KEYS } from '../sim/types';
import { deriveStrategicMap } from '../sim/strategicMap';
import { MapLauncher, mapBandLabel, THEATRE_IDS, theatreDisplayName } from './StrategicMap';
import { TURN_INFO } from '../content/era1961/briefings';
import { computeEndingId } from '../content/era1961/endings';
import { LAST_TURN, LEGACY_LAST_TURN, PREC_START_TURN } from '../sim/engine';
import { useI18n, type I18nKey } from '../i18n';
import { theatreReportTextInLang } from '../content/era1961/enTheatreReport';
import { periodInLang } from './turnLabels';

interface ReportViewProps {
  state: GameState;
  report: TurnReport;
  onNext: () => void;
}

function signed(n: number): string {
  const v = Math.round(n);
  if (v === 0) return '0';
  return `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
}

export function ReportView({ state, report, onNext }: ReportViewProps) {
  const { lang, t } = useI18n();
  const isPrec = state.turn >= PREC_START_TURN;
  const arrival = state.turn === LEGACY_LAST_TURN ? computeEndingId(state) : null;
  const endsNow = state.turn >= LAST_TURN || (isPrec === false && state.turn === LEGACY_LAST_TURN && (arrival === 'punho' || arrival === 'junta'));
  const nextInfo = endsNow ? null : TURN_INFO[state.turn + 1];
  const nextShort = nextInfo?.short ?? '';
  const nextLabel = endsNow
    ? isPrec
      ? t('rp.closeBookVI')
      : lang === 'en'
        ? 'Close Book V →'
        : 'Fechar o Livro V →'
    : state.turn === LEGACY_LAST_TURN
      ? t('rp.turn29Next')
      : lang === 'en'
        ? `Advance to ${nextShort} →`
        : `Avançar para ${nextShort} →`;
  const w = report.war;
  const mapModel = useMemo(() => deriveStrategicMap(state), [state]);

  return (
    <main id="main-content" tabIndex={-1} className="report-screen">
      <div className="briefing-heading">
        <p className="section-eyebrow">{lang === 'en' ? (isPrec ? t('rp.titlePrec') : t('rp.title')) : report.title}</p>
        <h1 className="section-title">{isPrec ? t('rp.titlePrec') : t('rp.title')}</h1>
        {lang === 'en' && <p className="i18n-note" data-testid="en-note">{t('rp.enNote')}</p>}
        <p className="section-sub">{periodInLang(report.periodLabel, lang)}</p>
        <MapLauncher state={state} />
      </div>

      <div className="report-grid">
        <article className="report-main panel">
          <h2 className="panel-title">{t('rp.what')}</h2>
          <div className="report-narrative">
            {report.narrative.map((p, i) => (
              <p key={i}>{theatreReportTextInLang(p, lang).text}</p>
            ))}
          </div>

          {report.warnings.length > 0 && (
            <div className="report-warnings">
              {report.warnings.map((wn) => (
                <p key={wn}>⚠ {theatreReportTextInLang(wn, lang).text}</p>
              ))}
            </div>
          )}

          {!isPrec && (
          <div className="report-war">
            <h3 className="subhead">{t('rp.angolaEnd')}</h3>
            <div className="war-stats">
              <div>
                <span>{t('rp.controlo')}</span>
                <strong>{Math.round(state.theatres.angola.controlo)}%</strong>
                <em className={w.controloDelta >= 0 ? 'pos' : 'neg'}>{signed(w.controloDelta)}</em>
              </div>
              <div>
                <span>{t('rp.guerrilha')}</span>
                <strong>{Math.round(state.theatres.angola.guerrilha)}</strong>
                <em className={w.guerrilhaDelta <= 0 ? 'pos' : 'neg'}>{signed(w.guerrilhaDelta)}</em>
              </div>
              <div>
                <span>{t('rp.apoio')}</span>
                <strong>{Math.round(state.theatres.angola.apoio)}</strong>
                <em className={w.apoioDelta >= 0 ? 'pos' : 'neg'}>{signed(w.apoioDelta)}</em>
              </div>
              <div>
                <span>{t('rp.tropas')}</span>
                <strong>{state.theatres.angola.tropas} {t('rp.troopsUnit')}</strong>
                <em>&nbsp;</em>
              </div>
            </div>
          </div>
          )}

          {!isPrec && (
          <div className="human-cost">
            <h3 className="subhead">{t('rp.humanCost')}</h3>
            <div className="cost-grid">
              <div>
                <span>{t('rp.milDead')}</span>
                <strong>{w.militaresMortos.toLocaleString('pt-PT')}</strong>
              </div>
              <div>
                <span>{t('rp.civDead')}</span>
                <strong>{w.civisMortos.toLocaleString('pt-PT')}</strong>
              </div>
              <div>
                <span>{t('rp.guerDead')}</span>
                <strong>{w.guerrilhaMortos.toLocaleString('pt-PT')}</strong>
              </div>
            </div>
            <p className="cost-total">
              {t('rp.costTotalPrefix')} <strong>{state.casualties.militares.toLocaleString('pt-PT')}</strong>{' '}
              {t('rp.militaryDeadLower')}; <strong>{state.casualties.civis.toLocaleString('pt-PT')}</strong>{' '}
              {t('rp.civilianDeadLower')} ({t('rp.modelEstimate')}).
            </p>
          </div>
          )}
        </article>

        <aside className="report-side">
          <section className="panel indicators-panel">
            <h2 className="panel-title">{t('rp.meters')}</h2>
            <ul className="indicator-list">
              {METER_KEYS.map((k) => {
                const delta = report.after.meters[k] - report.before.meters[k];
                const val = state.meters[k];
                return (
                  <li key={k} className="indicator-row">
                    <span className="ind-label">{t(`m.${k}` as I18nKey)}</span>
                    <span className="ind-bar"><i style={{ width: `${val}%` }} /></span>
                    <span className="ind-value">{Math.round(val)}</span>
                    <span className={`ind-delta ${delta >= 0 ? 'pos' : 'neg'}`}>{signed(delta)}</span>
                  </li>
                );
              })}
              {!isPrec && (
                <li className="indicator-row indicator-reserves">
                  <span className="ind-label">{t('ep.treasury')}</span>
                  <span className="ind-value ind-wide">{Math.round(state.reservas).toLocaleString('pt-PT')}</span>
                  <span className={`ind-delta ${state.reservas - report.before.reservas >= 0 ? 'pos' : 'neg'}`}>
                    {signed(state.reservas - report.before.reservas)}
                  </span>
                </li>
              )}
            </ul>
          </section>

          <section className="panel press-panel">
            <h2 className="panel-title">{t('rp.press')}</h2>
            <ul className="press-list">
              {report.press.map((p) => (
                <li key={p.paper}>
                  <span className="press-paper">{p.paper}</span>
                  <p>{theatreReportTextInLang(p.line, lang).text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="panel report-map-panel"
            aria-label={t('rp.mapWhat')}
            data-testid="report-map-panel"
          >
            <h2 className="panel-title">{t('rp.mapWhat')}</h2>
            <div className="report-map-theatres">
              {THEATRE_IDS.map((id) => {
                const view = mapModel.theatres[id];
                const theatre = state.theatres[id];
                return (
                  <div className="report-map-theatre" key={id} data-report-map-theatre={id}>
                    <h3>
                      {theatreDisplayName(id, lang, state.turn)}
                      {!view.frontOpen && (
                        <span className="report-map-closed">{t('map.frontClosed')}</span>
                      )}
                    </h3>
                    <dl className="report-map-rows">
                      <div className="report-map-row">
                        <dt>{t('br.controlo')}</dt>
                        <dd>
                          {Math.round(theatre.controlo)}%{' '}
                          <span className="report-map-band">
                            {mapBandLabel('estado', view.presence.band, lang)}
                          </span>
                          {id === 'angola' && !isPrec && (
                            <span className={`report-map-delta ${w.controloDelta >= 0 ? 'is-pos' : 'is-neg'}`}>
                              {signed(w.controloDelta)}
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="report-map-row">
                        <dt>{t('br.guerrilha')}</dt>
                        <dd>
                          {view.frontOpen ? (
                            <>
                              {Math.round(theatre.guerrilha)}{' '}
                              <span className="report-map-band">
                                {mapBandLabel('guerrilha', view.insurgent.band, lang)}
                              </span>
                            </>
                          ) : (
                            <span className="report-map-band">{t('map.frontClosed')}</span>
                          )}
                          {id === 'angola' && !isPrec && (
                            <span className={`report-map-delta ${w.guerrilhaDelta <= 0 ? 'is-pos' : 'is-neg'}`}>
                              {signed(w.guerrilhaDelta)}
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="report-map-row">
                        <dt>{t('br.apoio')}</dt>
                        <dd>
                          {Math.round(theatre.apoio)}{' '}
                          <span className="report-map-band">
                            {mapBandLabel('apoio', view.support.band, lang)}
                          </span>
                          {id === 'angola' && !isPrec && (
                            <span className={`report-map-delta ${w.apoioDelta >= 0 ? 'is-pos' : 'is-neg'}`}>
                              {signed(w.apoioDelta)}
                            </span>
                          )}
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
            {!isPrec && <p className="report-map-note">{t('rp.mapNote')}</p>}
          </section>
        </aside>
      </div>

      <div className="briefing-cta">
        <button type="button" className="btn-primary btn-large" onClick={onNext} data-action="next-turn">
          {nextLabel}
        </button>
      </div>
    </main>
  );
}
