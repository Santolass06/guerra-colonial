import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { GameState } from '../sim/types';
import { PREC_START_TURN } from '../sim/engine';
import { deriveStrategicMap } from '../sim/strategicMap';
import {
  buildJournal,
  journalTheatreName,
  type JournalDeltas,
  type JournalEntry,
  type JournalQuarter,
} from '../sim/journal';
import { useI18n, type I18nKey } from '../i18n';
import { StrategicMap, StrategicMapModal, THEATRE_IDS } from './StrategicMap';
import { SentimentDetail } from './SentimentDetail';

export type RailTab = 'diario' | 'mapa' | 'situacao';

const TAB_ORDER: RailTab[] = ['diario', 'mapa', 'situacao'];

const TAB_LABELS: Record<RailTab, I18nKey> = {
  diario: 'rail.tabDiario',
  mapa: 'rail.tabMapa',
  situacao: 'rail.tabSituacao',
};

interface ViewRailProps {
  state: GameState;
  onOpenJournal: () => void;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('pt-PT');
}

function signed(n: number): string {
  const v = Math.round(n);
  if (v === 0) return '0';
  return `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
}

function hasDeltas(deltas: JournalDeltas): boolean {
  return deltas.meters.length > 0 || deltas.reservas !== 0 || deltas.angola !== null;
}

function QuarterEntries({ entries }: { entries: JournalEntry[] }) {
  const { t } = useI18n();
  if (entries.length === 0) return null;
  return (
    <ul className="rail-entries">
      {entries.map((entry, index) => {
        if (entry.kind === 'decisao') {
          return (
            <li className="rail-entry" key={`decisao-${index}`} data-rail-entry="decisao">
              <span className="rail-entry-tag">{t('jr.scene')}</span>
              <strong>{entry.title}</strong>
              <em>{entry.choiceLabel}</em>
            </li>
          );
        }
        if (entry.kind === 'pedido') {
          return (
            <li className="rail-entry" key={`pedido-${entry.requestId}-${index}`} data-rail-entry="pedido">
              <span className="rail-entry-tag">{t('jr.request')}</span>
              <strong>{entry.title}</strong>
              <em>
                {entry.choiceLabel} · {entry.costLabel}
              </em>
            </li>
          );
        }
        if (entry.kind === 'operacao') {
          return (
            <li className="rail-entry" key={`operacao-${entry.opId}-${index}`} data-rail-entry="operacao">
              <span className="rail-entry-tag">{t('jr.operation')}</span>
              <strong>{entry.name}</strong>
              <em>
                {entry.phaseLabel} · {entry.statusLabel} · {entry.gradeLabel}
                {entry.exposed ? ` · ${t('th.exposedShort')}` : ''}
                {entry.alternateHistory ? ` · ${t('th.alt')}` : ''}
              </em>
            </li>
          );
        }
        return (
          <li className="rail-entry rail-entry--aviso" key={`aviso-${index}`} data-rail-entry="aviso">
            <span className="rail-entry-tag">⚠ {t('jr.warning')}</span>
            {entry.text}
          </li>
        );
      })}
    </ul>
  );
}

function QuarterDeltas({ turn, deltas }: { turn: number; deltas: JournalDeltas }) {
  const { lang, t } = useI18n();
  if (!hasDeltas(deltas)) return null;
  const isPrec = turn >= PREC_START_TURN;
  return (
    <ul className="rail-deltas" aria-label={t('jr.changes')}>
      {deltas.meters.map(({ key, delta }) => (
        <li key={key} className={`rail-delta ${delta > 0 ? 'is-pos' : 'is-neg'}`} data-rail-delta={key}>
          <span>{t(`m.${key}` as I18nKey)}</span>
          <strong>{signed(delta)}</strong>
        </li>
      ))}
      {!isPrec && deltas.reservas !== 0 && (
        <li className={`rail-delta ${deltas.reservas > 0 ? 'is-pos' : 'is-neg'}`} data-rail-delta="reservas">
          <span>{t('jr.treasury')}</span>
          <strong>{signed(deltas.reservas)}</strong>
        </li>
      )}
      {deltas.angola && (
        <>
          <li className={`rail-delta ${deltas.angola.controlo >= 0 ? 'is-pos' : 'is-neg'}`} data-rail-delta="angola-controlo">
            <span>
              {t('br.controlo')} · {journalTheatreName('angola', lang, turn)}
            </span>
            <strong>{signed(deltas.angola.controlo)}</strong>
          </li>
          <li className={`rail-delta ${deltas.angola.guerrilha <= 0 ? 'is-pos' : 'is-neg'}`} data-rail-delta="angola-guerrilha">
            <span>
              {t('br.guerrilha')} · {journalTheatreName('angola', lang, turn)}
            </span>
            <strong>{signed(deltas.angola.guerrilha)}</strong>
          </li>
          <li className={`rail-delta ${deltas.angola.apoio >= 0 ? 'is-pos' : 'is-neg'}`} data-rail-delta="angola-apoio">
            <span>
              {t('br.apoio')} · {journalTheatreName('angola', lang, turn)}
            </span>
            <strong>{signed(deltas.angola.apoio)}</strong>
          </li>
        </>
      )}
    </ul>
  );
}

function quarterIsEmpty(q: JournalQuarter): boolean {
  return q.entries.length === 0 && !hasDeltas(q.deltas);
}

function RailJournal({ state, onOpenJournal }: ViewRailProps) {
  const { lang, t } = useI18n();
  const { quarters } = useMemo(() => buildJournal(state, lang), [state, lang]);
  const current = quarters[0];
  const past = quarters.slice(1);
  const empty = !current || (quarterIsEmpty(current) && past.length === 0);

  return (
    <>
      <h2 className="rail-heading">{t('rail.diarioTitle')}</h2>
      {empty ? (
        <p className="rail-empty" data-testid="rail-journal-empty">
          {t('rail.diarioEmpty')}
        </p>
      ) : (
        <>
          <article className="rail-quarter" data-rail-quarter={current.turn} data-rail-current="true">
            <div className="rail-quarter-head">
              <h3 className="rail-quarter-title">{current.label}</h3>
              <span className="rail-quarter-tag">{t('rail.currentQuarter')}</span>
            </div>
            {quarterIsEmpty(current) ? (
              <p className="rail-empty">{t('rail.quarterEmpty')}</p>
            ) : (
              <>
                <QuarterEntries entries={current.entries} />
                <QuarterDeltas turn={current.turn} deltas={current.deltas} />
              </>
            )}
          </article>
          {past.length > 0 && (
            <div className="rail-prev-list">
              {past.map((q) => (
                <details className="rail-prev" key={q.turn} data-rail-quarter={q.turn} data-rail-past="true">
                  <summary>
                    {q.label}
                    {q.entries.length > 0 ? ` · ${q.entries.length} ${t('rail.entryCount')}` : ''}
                  </summary>
                  {quarterIsEmpty(q) ? (
                    <p className="rail-empty">{t('rail.quarterEmpty')}</p>
                  ) : (
                    <>
                      <QuarterEntries entries={q.entries} />
                      <QuarterDeltas turn={q.turn} deltas={q.deltas} />
                    </>
                  )}
                </details>
              ))}
            </div>
          )}
        </>
      )}
      <button
        type="button"
        className="btn-secondary rail-journal-open"
        onClick={onOpenJournal}
        data-testid="rail-open-journal"
      >
        {t('rail.diarioOpen')}
      </button>
    </>
  );
}

function RailSituation({ state }: { state: GameState }) {
  const { lang, t } = useI18n();
  const { standings } = useMemo(() => buildJournal(state, lang), [state, lang]);
  const model = useMemo(() => deriveStrategicMap(state), [state]);
  const isPrec = state.turn >= PREC_START_TURN;

  return (
    <>
      <h2 className="rail-heading">{t('rail.situacaoTitle')}</h2>

      <h3 className="rail-subhead">{t('jr.meters')}</h3>
      <ul className="rail-meter-list">
        {standings.meters.map((meter) => (
          <li className={`rail-meter is-${meter.band}`} key={meter.key} data-rail-meter={meter.key}>
            <span className="rail-meter-label">{meter.label}</span>
            <strong className="rail-meter-value">{meter.value}</strong>
            <span className="rail-meter-band">{meter.bandLabel}</span>
            <span className="rail-bar" aria-hidden="true">
              <i style={{ width: `${Math.max(0, Math.min(100, meter.value))}%` }} />
            </span>
          </li>
        ))}
      </ul>

      {(!isPrec || standings.secretFunds > 0) && (
        <dl className="rail-facts">
          {!isPrec && (
            <div>
              <dt>{t('jr.treasury')}</dt>
              <dd>
                {fmt(standings.reservas)} <small>{t('unit.thousandContos')}</small>
              </dd>
            </div>
          )}
          {standings.secretFunds > 0 && (
            <div>
              <dt>{t('jr.secretFunds')}</dt>
              <dd>
                {fmt(standings.secretFunds)} <small>{t('unit.thousandContos')}</small>
              </dd>
            </div>
          )}
        </dl>
      )}

      <h3 className="rail-subhead">{t('jr.theatres')}</h3>
      <div className="rail-theatres">
        {THEATRE_IDS.map((id) => {
          const theatre = standings.theatres.find((row) => row.id === id);
          if (!theatre) return null;
          const view = model.theatres[id];
          return (
            <div className="rail-theatre" key={id} data-rail-theatre={id}>
              <h4>{theatre.name}</h4>
              <dl>
                <div>
                  <dt>{t('br.controlo')}</dt>
                  <dd>
                    {theatre.controlo}% <small>{theatre.presence.label}</small>
                  </dd>
                </div>
                <div>
                  <dt>{t('br.guerrilha')}</dt>
                  <dd>
                    {theatre.guerrilha}{' '}
                    <small>{view.frontOpen ? theatre.insurgent.label : t('map.frontClosed')}</small>
                  </dd>
                </div>
                <div>
                  <dt>{t('br.apoio')}</dt>
                  <dd>
                    {theatre.apoio} <small>{theatre.support.label}</small>
                  </dd>
                </div>
                <div>
                  <dt>{t('br.tropas')}</dt>
                  <dd>
                    {theatre.tropas} {t('rp.troopsUnit')}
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

      <h3 className="rail-subhead">{t('rail.activeOps')}</h3>
      {standings.activeOperations.length === 0 ? (
        <p className="rail-sub">{t('rail.noActiveOps')}</p>
      ) : (
        <ul className="rail-op-list">
          {standings.activeOperations.map((op) => {
            const name = lang === 'en' ? op.nameEn : op.namePt;
            const statusLabel = op.status === 'concluida' ? t('map.statusConcluida') : t('map.statusEmCurso');
            const gradeLabel = t(`th.grades.${op.grade}` as I18nKey);
            return (
              <li key={op.opId} data-rail-op={op.opId}>
                <span className="rail-op-name">{name}</span>
                <span className="rail-op-meta">
                  {t('map.phase')} {op.phaseIndex}/{op.phaseCount} · {statusLabel} · {gradeLabel}
                </span>
                {(op.exposed || op.alternateHistory) && (
                  <span className="rail-op-badges">
                    {op.exposed && <span className="map-op-badge map-op-badge--exposed">{t('th.exposedShort')}</span>}
                    {op.alternateHistory && <span className="map-op-badge map-op-badge--alt">{t('th.alt')}</span>}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <h3 className="rail-subhead">{t('jr.sentiments')}</h3>
      <ul className="rail-sentiment-list">
        {standings.sentiments.map((row) => (
          <li className="rail-sentiment-row" key={row.id} data-rail-sentiment={row.id}>
            <span>{row.name}</span>
            <span className="rail-sentiment-band">
              {row.bandLabel} · {row.value}
            </span>
            <SentimentDetail name={row.name} blurb={row.blurb} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function ViewRail({ state, onOpenJournal }: ViewRailProps) {
  const { lang, t } = useI18n();
  const [tab, setTab] = useState<RailTab>('diario');
  const [mapOpen, setMapOpen] = useState(false);
  const model = useMemo(() => deriveStrategicMap(state), [state]);
  const tabRefs = useRef<Record<RailTab, HTMLButtonElement | null>>({ diario: null, mapa: null, situacao: null });

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TAB_ORDER.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TAB_ORDER.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const next = TAB_ORDER[nextIndex];
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <aside className="view-rail" data-testid="view-rail" aria-label={t('rail.label')}>
      {lang === 'en' && model.operationNameFallback && tab !== 'mapa' && (
        <p className="i18n-note" data-testid="en-note">{t('th.enNote')}</p>
      )}
      <div className="rail-tabs" role="tablist" aria-label={t('rail.tabs')}>
        {TAB_ORDER.map((id, index) => (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`rail-tab-${id}`}
            className={`rail-tab ${tab === id ? 'is-active' : ''}`}
            aria-selected={tab === id}
            aria-controls={`rail-panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            data-testid={`rail-tab-${id}`}
            onClick={() => setTab(id)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
          >
            {t(TAB_LABELS[id])}
          </button>
        ))}
      </div>

      {tab === 'diario' && (
        <section
          className="rail-panel"
          id="rail-panel-diario"
          role="tabpanel"
          aria-labelledby="rail-tab-diario"
          tabIndex={0}
          data-testid="rail-panel-diario"
        >
          <RailJournal state={state} onOpenJournal={onOpenJournal} />
        </section>
      )}

      {tab === 'mapa' && (
        <section
          className="rail-panel"
          id="rail-panel-mapa"
          role="tabpanel"
          aria-labelledby="rail-tab-mapa"
          tabIndex={0}
          data-testid="rail-panel-mapa"
        >
          <h2 className="rail-heading">{t('rail.mapaTitle')}</h2>
          <StrategicMap model={model} idPrefix="rail" variant="rail" />
          <button
            type="button"
            className="btn-secondary rail-open-map"
            onClick={() => setMapOpen(true)}
            data-testid="rail-open-map"
          >
            {t('rail.openMap')}
          </button>
          {mapOpen && <StrategicMapModal model={model} onClose={() => setMapOpen(false)} />}
        </section>
      )}

      {tab === 'situacao' && (
        <section
          className="rail-panel"
          id="rail-panel-situacao"
          role="tabpanel"
          aria-labelledby="rail-tab-situacao"
          tabIndex={0}
          data-testid="rail-panel-situacao"
        >
          <RailSituation state={state} />
        </section>
      )}
    </aside>
  );
}
