import type { GameState, TurnReport } from '../sim/types';
import { getBriefing, TURN_INFO } from '../content/era1961/briefings';
import { computeSuccessor, getEnding, coupRisk, SUCCESSORS, type EndingId, type SuccessorId } from '../content/era1961/endings';
import {
  privateEpilogue,
  privateStats,
  privateStatsInLang,
  privateStatsNeedsFallback,
} from '../content/era1961/private';
import { bondStats, bondStatsInLang, bondStatsNeedsFallback } from '../content/era1961/relations';
import { ERA1961_SENTIMENTS } from '../content/era1961/sentiments';
import { ERA1974_SENTIMENTS } from '../content/era1974/sentiments';
import { SENTIMENT_BANDS, sentimentBand } from '../sim/sentiments';
import { isExposureBand, progressLineFor } from '../sim/theatre';
import { theatreNameForTurn } from '../sim/theatreNames';
import { theatreProfileFor } from '../content/era1961/theatre';
import { PREC_START_TURN, reserveBridgeForTurn, scenesForTurn } from '../sim/engine';
import { PREC_ENDING_IDS } from '../content/era1974/endings';
import { briefingInLang, endingInLang, inboxInLang, successorInLang } from '../content/era1961/en';
import { theatreProfileInLang } from '../content/era1961/enTheatre';
import { Portrait } from './Portrait';
import { RichText } from './RichText';
import { METER_KEYS } from '../sim/types';
import { useI18n, type I18nKey } from '../i18n';
import { chapterInLang, periodInLang } from './turnLabels';
import { MapLauncher } from './StrategicMap';
import { deriveStrategicMap } from '../sim/strategicMap';
import { SentimentDetail } from './SentimentDetail';

interface StartProps {
  hasSave: boolean;
  hasGuidedSave?: boolean;
  saveNotices?: I18nKey[];
  onNew: () => void;
  onContinue: () => void;
  onGuided: () => void;
  onOpenSaves: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
  onOpenHelp?: () => void;
  onOpenCredits: () => void;
}

export function StartScreen({
  hasSave,
  hasGuidedSave,
  saveNotices,
  onNew,
  onContinue,
  onGuided,
  onOpenSaves,
  onOpenArchive,
  onOpenSettings,
  onOpenHelp,
  onOpenCredits,
}: StartProps) {
  const { t } = useI18n();
  return (
    <main id="main-content" tabIndex={-1} className="start-screen">
      <div className="start-vignette" aria-hidden="true" />
      <div className="start-inner">
        <p className="start-kicker">{t('st.kicker')}</p>
        <h1 className="start-title">{t('st.title')}</h1>
        <div className="start-rule" aria-hidden="true">
          <span />
          <i>✦</i>
          <span />
        </div>
        <p className="start-subtitle">{t('st.subtitle')}</p>
        <p className="start-tagline">
          {t('st.tag1')}
          <br />
          {t('st.tag2')}
        </p>

        <div className="start-menu">
          <div className="start-actions">
            <button type="button" className="btn-primary btn-large" onClick={onNew}>
              {t('st.new')}
            </button>
            {hasSave && (
              <button type="button" className="btn-secondary btn-large" onClick={onContinue}>
                {t('st.cont')}
              </button>
            )}
            <button
              type="button"
              className="btn-secondary btn-large"
              onClick={onOpenSaves}
              data-testid="open-saves"
            >
              {t('st.saves')}
            </button>
            <button
              type="button"
              className="btn-secondary btn-large start-guided"
              onClick={onGuided}
              data-testid="start-guided"
            >
              <span className="start-guided-title">{t('st.guided')}</span>
              <span className="start-guided-sub">{hasGuidedSave ? t('st.guidedResume') : t('st.guidedSub')}</span>
            </button>
          </div>
          <div className="start-links">
            <button type="button" className="start-link" onClick={onOpenArchive}>
              {t('st.archive')}
            </button>
            <button type="button" className="start-link" onClick={onOpenSettings} data-testid="start-settings">
              {t('st.settings')}
            </button>
            {onOpenHelp && (
              <button type="button" className="start-link" onClick={onOpenHelp} data-testid="start-help">
                {t('st.help')}
              </button>
            )}
            <button
              type="button"
              className="start-link"
              onClick={onOpenCredits}
              data-testid="open-credits"
            >
              {t('st.credits')}
            </button>
          </div>
        </div>

        {saveNotices && saveNotices.length > 0 && (
          <p className="start-notice" role="status">
            {saveNotices.map((key) => t(key)).join(' ')}
          </p>
        )}

        <p className="start-note">
          {t('st.note')}
        </p>
      </div>
    </main>
  );
}

export function PrologueIntro({ onOpen }: { onOpen: () => void }) {
  const { t } = useI18n();
  return (
    <main id="main-content" tabIndex={-1} className="prologue-screen">
      <article className="letter-sheet">
        <header className="letter-head">
          <span>{t('pr.head1')}</span>
          <span>{t('pr.head2')}</span>
        </header>
        <div className="letter-meta">
          <span>{t('pr.place')}</span>
          <span>{t('pr.date')}</span>
        </div>
        <h1 className="letter-title">{t('pr.title')}</h1>
        <div className="letter-body">
          <p>{t('pr.p1')}</p>
          <p>{t('pr.p2')}</p>
          <p>{t('pr.p3')}</p>
        </div>
        <div className="letter-sign">
          <span>{t('pr.sign')}</span>
          <i>{t('pr.stamp')}</i>
        </div>
        <div className="letter-actions">
          <button type="button" className="btn-primary btn-large" onClick={onOpen}>
            {t('pr.open')}
          </button>
        </div>
      </article>
    </main>
  );
}

interface BriefingProps {
  state: GameState;
  onOpenCouncil: () => void;
  onOpenTerm: (entryId: string) => void;
}

export function BriefingScreen({ state, onOpenCouncil, onOpenTerm }: BriefingProps) {
  const { lang, t } = useI18n();
  const { briefing: b, translated: briefTranslated } = briefingInLang(getBriefing(state, state.turn), state.turn, lang, state.flags);
  const info = TURN_INFO[state.turn];
  const ang = state.theatres.angola;
  const gu = state.theatres.guine;
  const guineName = theatreNameForTurn('guine', lang, state.turn);
  const guineLabel = lang === 'en' ? `Situation in ${guineName}` : `Situação na ${guineName}`;
  const mo = state.theatres.mocambique;
  const risk = coupRisk(state);
  const bridge = reserveBridgeForTurn(state, state.turn);
  const showBriefingBridge =
    bridge.priorReserves !== null && (bridge.delayedConsequences !== 0 || bridge.other !== 0);
  const letters = state.inbox.filter((i) => i.turn === state.turn).map((raw) => ({ raw, ...inboxInLang(raw, state.requests[raw.requestId], lang) }));
  const isPrec = state.turn >= PREC_START_TURN;
  const upcomingScenes = scenesForTurn(state, state.turn).length;
  const privPt = privateStats(state);
  const bondsPt = bondStats(state);
  const priv = privateStatsInLang(privPt, lang);
  const bonds = bondStatsInLang(bondsPt, lang);
  const mapModel = deriveStrategicMap(state);
  const privateFallback = !isPrec && lang === 'en' && privateStatsNeedsFallback(privPt);
  const bondFallback = !isPrec && lang === 'en' && bondStatsNeedsFallback(bondsPt);
  const theatreProgressFallback =
    !isPrec &&
    lang === 'en' &&
    (mapModel.operationNameFallback ||
      Object.values(state.operationProgress).some((prog) => {
        const profile = theatreProfileFor(prog.opId);
        return profile ? !theatreProfileInLang(profile, 'en').translated : false;
      }));
  const auxiliaryFallback = privateFallback || bondFallback || theatreProgressFallback;
  const fallbackNotice =
    lang === 'en'
      ? [!briefTranslated ? t('br.enNote') : '', auxiliaryFallback ? t('br.auxFallback') : '']
          .filter(Boolean)
          .join(' ') || null
      : null;
  const sentimentConfig = isPrec ? ERA1974_SENTIMENTS : ERA1961_SENTIMENTS;
  const sentimentRows = sentimentConfig.sentiments.map((def) => {
    const value = Math.round(state.sentiments[def.id] ?? def.start);
    const band = sentimentBand(value);
    return {
      id: def.id,
      name: lang === 'en' ? def.nameEn : def.name,
      blurb: lang === 'en' ? def.blurbEn : def.blurb,
      value,
      band,
      bandLabel: lang === 'en' ? SENTIMENT_BANDS[band].en : SENTIMENT_BANDS[band].pt,
    };
  });
  const succFlag = state.flags.sucessor1968;
  const headName = typeof succFlag === 'string' && succFlag in SUCCESSORS ? SUCCESSORS[succFlag as SuccessorId].name : null;
  const climate =
    risk >= 60 ? t('br.climate3') : risk >= 50 ? t('br.climate2') : risk >= 40 ? t('br.climate1') : t('br.climate0');
  return (
    <main id="main-content" tabIndex={-1} className="briefing-screen">
      <div className="briefing-heading">
        <p className="section-eyebrow">{isPrec ? t('br.precEyebrow') : t('br.eyebrow')} · {chapterInLang(info.chapter, lang)}</p>
        <h1 className="section-title">{periodInLang(info.period, lang)}</h1>
        <p className="section-sub">{t('br.sub')}</p>
        {state.guided && (
          <p className="guided-note" role="note" data-testid="guided-note">
            {t('gd.note')}
          </p>
        )}
        {lang === 'en' && fallbackNotice && <p className="i18n-note" data-testid="en-note">{fallbackNotice}</p>}
        {!isPrec && headName && (
          <p className="briefing-head-of-gov" data-testid="head-of-government">
            {t('br.head')}: <strong>{headName}</strong> · {t('br.succ')}
          </p>
        )}
        <MapLauncher state={state} />
        {showBriefingBridge && bridge.priorReserves !== null && (
          <p className="briefing-bridge" data-testid="briefing-reserve-bridge">
            {t('wr.prevReportReserves')}: {Math.round(bridge.priorReserves).toLocaleString('pt-PT')}
            {bridge.delayedConsequences !== 0 && (
              <>
                {' · '}
                {t('wr.delayedConsequences')}:{' '}
                {`${bridge.delayedConsequences < 0 ? '−' : '+'}${Math.abs(Math.round(bridge.delayedConsequences)).toLocaleString('pt-PT')}`}
              </>
            )}
            {bridge.other !== 0 && (
              <>
                {' · '}
                {t('wr.otherAdjustments')}:{' '}
                {`${bridge.other < 0 ? '−' : '+'}${Math.abs(Math.round(bridge.other)).toLocaleString('pt-PT')}`}
              </>
            )}
            {' · '}
            {t('wr.resStart')}: {Math.round(state.reservas).toLocaleString('pt-PT')} {t('unit.thousandContos')}
          </p>
        )}
      </div>

      <div className="briefing-grid">
        <div className="briefing-main">
        <section className="newspaper" aria-label={t('br.ariaNewspaper')}>
          <div className="newspaper-top">
            <span>{t('br.newspaperVolume')}</span>
            <span>{t('br.newspaperPrice')}</span>
          </div>
          <h2 className="newspaper-masthead">{b.masthead}</h2>
          <p className="newspaper-edition">{b.edition}</p>
          <p className="newspaper-lookahead" data-testid="newspaper-lookahead">{t('br.lookAhead')}</p>
          <div className="rule-double" />
          <h3 className="newspaper-lead">{b.lead}</h3>
          <p className="newspaper-sub">{b.sub}</p>
          <div className="rule-thin" />
          <div className="newspaper-cols">
            {b.items.map((it) => (
              <div className="newspaper-item" key={it.title}>
                <h4>{it.title}</h4>
                <p>{it.text}</p>
              </div>
            ))}
          </div>
          <p className="newspaper-foot">{t('br.newspaperFooter')}</p>
        </section>
          <section className="panel agenda-card">
            <h3 className="panel-title">{t('br.agenda')}</h3>
            <ol className="agenda-list">
              {b.agenda.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="briefing-side">
          <section className="memo-card" aria-label={t('br.ariaMemo')}>
            <span className="stamp stamp-reservado" aria-hidden="true">
              {t('br.reserved')}
            </span>
            <p className="memo-role">{b.memoFrom} · {b.memoRole}</p>
            <h3 className="memo-subject">{lang === 'en' ? 'Subject' : 'Assunto'}: {b.memoSubject}</h3>
            <div className="memo-body">
              {b.memoParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>


          {!isPrec && (
          <section className="panel situation-card">
            <h3 className="panel-title">{t('br.angola')}</h3>
            <div className="situation-grid">
              <div><span>{t('br.controlo')}</span><strong>{Math.round(ang.controlo)}%</strong></div>
              <div><span>{t('br.guerrilha')}</span><strong>{Math.round(ang.guerrilha)}</strong></div>
              <div><span>{t('br.apoio')}</span><strong>{Math.round(ang.apoio)}</strong></div>
              <div><span>{t('br.tropas')}</span><strong>{lang === 'en' ? `${ang.tropas}k` : `${ang.tropas} mil`}</strong></div>
            </div>
            <p className="situation-caption">{t('br.angolaCaption')}</p>
            <p className={`situation-note ${risk >= 50 ? 'is-danger' : ''}`}>
              <strong>{t('br.climate')}</strong> {climate}
            </p>
          </section>
          )}

          {!isPrec && state.turn >= 6 && (
            <section className="panel situation-card guine-card" aria-label={guineLabel} data-testid="guine-card">
              <h3 className="panel-title">{guineLabel}</h3>
              <div className="situation-grid">
                <div><span>{t('br.controlo')}</span><strong>{Math.round(gu.controlo)}%</strong></div>
                <div><span>{t('br.guerrilha')}</span><strong>{Math.round(gu.guerrilha)}</strong></div>
                <div><span>{t('br.apoio')}</span><strong>{Math.round(gu.apoio)}</strong></div>
                <div><span>{t('br.tropas')}</span><strong>{lang === 'en' ? `${gu.tropas}k` : `${gu.tropas} mil`}</strong></div>
              </div>
              <p className="situation-caption">{t('br.guineCaption')}</p>
              <p className={`situation-note ${gu.controlo < 70 ? 'is-danger' : ''}`}>
                <strong>Bissau:</strong>{' '}
                {gu.controlo < 70 ? t('br.guineNoteLow') : t('br.guineNoteHigh')}
              </p>
            </section>
          )}

          {!isPrec && state.turn >= 11 && (
            <section className="panel situation-card mocambique-card" aria-label={t('br.moz')} data-testid="mocambique-card">
              <h3 className="panel-title">{t('br.moz')}</h3>
              <div className="situation-grid">
                <div><span>{t('br.controlo')}</span><strong>{Math.round(mo.controlo)}%</strong></div>
                <div><span>{t('br.guerrilha')}</span><strong>{Math.round(mo.guerrilha)}</strong></div>
                <div><span>{t('br.apoio')}</span><strong>{Math.round(mo.apoio)}</strong></div>
                <div><span>{t('br.tropas')}</span><strong>{lang === 'en' ? `${mo.tropas}k` : `${mo.tropas} mil`}</strong></div>
              </div>
              <p className="situation-caption">{t('br.mozCaption')}</p>
              <p className={`situation-note ${mo.controlo < 74 ? 'is-danger' : ''}`}>
                <strong>{t('br.north')}</strong>{' '}
                {mo.controlo < 74 ? t('br.mozNoteLow') : t('br.mozNoteHigh')}
              </p>
            </section>
          )}

          <section className="panel sentiments-card" aria-label={t('br.sentiments')} data-testid="sentiments-card">
            <h3 className="panel-title">{t('br.sentiments')}</h3>
            <p className="situation-caption">{t('br.sentimentsNote')}</p>
            <ul className="sentiment-list">
              {sentimentRows.map((r) => (
                <li key={r.id} className="sentiment-row" data-sentiment={r.id} data-band={r.band}>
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

          {!isPrec && Object.keys(state.operationProgress).length > 0 && (
            <section className="panel sentiments-card theatre-card" aria-label={t('th.briefingTitle')} data-testid="theatre-card">
              <h3 className="panel-title">{t('th.briefingTitle')}</h3>
              {Object.values(state.operationProgress)
                .sort((a, b) => b.startedTurn - a.startedTurn)
                .map((prog) => {
                  const rawProfile = theatreProfileFor(prog.opId);
                  if (!rawProfile) return null;
                  const profile = theatreProfileInLang(rawProfile, lang).profile;
                  const summary = mapModel.theatres[rawProfile.theatre].operations.find((op) => op.opId === prog.opId);
                  const operationName = summary ? (lang === 'en' ? summary.nameEn : summary.namePt) : profile.name;
                  const phase = profile.phases[Math.max(0, Math.min(prog.phaseIndex - 1, profile.phases.length - 1))];
                  const line = phase ? progressLineFor(profile, phase, prog.grade, prog.exposed) : '';
                  const riskKey = `th.risk.${isExposureBand(prog.exposureRisk)}` as I18nKey;
                  return (
                    <div className="theatre-op-row" key={prog.opId} data-theatre-op={prog.opId}>
                      <div className="theatre-op-head">
                        <span className="theatre-op-name">{operationName}</span>
                        <span className="theatre-op-status">
                          {prog.status === 'concluida' ? t('th.done') : t('th.active')} ·{' '}
                          {t(`th.grades.${prog.grade}` as I18nKey)}
                        </span>
                      </div>
                      <p className="theatre-op-meta">
                        <strong>{t('th.progress')}:</strong> {line}
                      </p>
                      {profile.secrecy === 'secreta' && (
                        <p className="theatre-op-meta">
                          <strong>{prog.exposed ? t('th.exposed') : t('th.hidden')}</strong> · {t('th.risk')}: {t(riskKey)}
                        </p>
                      )}
                      {prog.alternateHistory && (
                        <p className="theatre-op-meta">
                          <span className="alt-badge">{t('th.alt')}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
            </section>
          )}

          {!isPrec && (
          <section className="panel private-card" aria-label={t('br.ariaPrivate')} data-testid="private-card">
            <div className="private-head">
              <Portrait id="emilia" size="sm" />
              <div>
                <h3 className="panel-title">{t('br.casa')}</h3>
                <p className="private-sub">{t('br.casaSub')}</p>
              </div>
            </div>
            <dl className="private-stats">
              <div>
                <dt>{t('br.saude')}</dt>
                <dd data-testid="private-saude">{priv.saudeLabel}</dd>
              </div>
              <div>
                <dt>{t('br.casaStat')}</dt>
                <dd data-testid="private-casa">{priv.casaLabel}</dd>
              </div>
            </dl>
            <p className="private-note" lang={privateFallback ? 'pt-PT' : undefined}>{priv.casaNote}</p>
            <p className="private-note" lang={privateFallback ? 'pt-PT' : undefined}>{priv.saudeNote}</p>
            <div className="bonds-block" data-testid="bonds" aria-label={t('br.ariaBonds')} lang={bondFallback ? 'pt-PT' : undefined}>
              <h4 className="bonds-title">{t('br.relacoes')}</h4>
              <p className="bonds-note" data-testid="bonds-note">{t('br.bondsNote')}</p>
              <ul className="bonds-list">
                {bonds.map((b) => (
                  <li key={b.id} className="bond-row" data-bond={b.id}>
                    <Portrait id={b.portrait} size="sm" entryId={b.archiveId} onOpenEntry={onOpenTerm} />
                    <div className="bond-content">
                      <div className="bond-head">
                        <button
                          type="button"
                          className="bond-name bond-archive-link"
                          onClick={() => onOpenTerm(b.archiveId)}
                          data-bond-archive={b.archiveId}
                          aria-label={`${b.name}: ${t('tb.archive')}`}
                        >
                          {b.name}
                        </button>
                        <span className="bond-level">{b.level}</span>
                      </div>
                      <span className="bond-role">{b.role}</span>
                      <p className="bond-note">{b.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          )}
        </aside>
      </div>

      {letters.length > 0 && (
        <section className="inbox-section" aria-label={t('br.ariaInbox')}>
          <p className="section-eyebrow">{t('br.inboxEyebrow')}</p>
          <h2 className="inbox-heading">{t('br.inbox')}</h2>
          {lang === 'en' && letters.some((l) => !l.translated) && (
            <p className="i18n-note" data-testid="inbox-fallback">
              Some letters remain in Portuguese in this build. Translated letters appear in English.
            </p>
          )}
          <div className="inbox-grid">
            {letters.map((l) => (
              <article className="inbox-letter" key={l.raw.requestId + l.item.title} lang={lang === 'en' && !l.translated ? 'pt-PT' : undefined}>
                <div className="inbox-head">
                  <Portrait id={l.item.portrait} size="sm" />
                  <div>
                    <span className="request-from">{l.item.from}</span>
                    <span className="request-role">{l.item.role}</span>
                  </div>
                </div>
                <h3>{l.item.title}</h3>
                <div className="request-letter">
                  {l.item.paragraphs.map((p, i) => (
                    <p key={i}>
                      <RichText text={p} onTerm={onOpenTerm} />
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="briefing-cta">
        {!state.guided && upcomingScenes > 0 && (
          <p className="briefing-cue" data-testid="briefing-scene-cue">
            {t('br.nextScenesPrefix')} {upcomingScenes} {t('br.nextScenes')}
          </p>
        )}
        <button
          type="button"
          className="btn-primary btn-large"
          onClick={onOpenCouncil}
          data-action={state.guided ? 'guided-open' : isPrec ? 'open-period' : 'open-council'}
        >
          {state.guided ? t('gd.followBriefing') : isPrec ? t('br.openPrec') : t('br.open')}
        </button>
      </div>
    </main>
  );
}

export function EpilogueScreen({
  state,
  onNewGame,
  onRestartGuided,
  onOpenArchive,
  onOpenCredits,
}: {
  state: GameState;
  onNewGame: () => void;
  onRestartGuided?: () => void;
  onOpenArchive: () => void;
  onOpenCredits?: () => void;
}) {
  const { lang, t } = useI18n();
  const endingRaw = getEnding((state.endingId ?? 'abril') as EndingId, state);
  const isPrecEnding = (PREC_ENDING_IDS as string[]).includes(endingRaw.id);
  const { ending, translated: endingTranslated } = endingInLang(endingRaw, endingRaw.id, lang);
  const succId = (typeof state.flags.sucessor1968 === 'string' ? state.flags.sucessor1968 : computeSuccessor(state)) as SuccessorId;
  const successorRaw = SUCCESSORS[succId] ?? SUCCESSORS.caetano;
  const { successor } = successorInLang(successorRaw, successorRaw.id, lang);
  return (
    <main id="main-content" tabIndex={-1} className="epilogue-screen">
      <article className="epilogue-card">
        {lang === 'en' && !endingTranslated && <p className="i18n-note" data-testid="en-note">{t('ep.enNote')}</p>}
        {state.guided && <p className="guided-epilogue" data-testid="guided-epilogue">{t('gd.epilogue')}</p>}
        <p className="epilogue-kicker">{ending.kicker}</p>
        <h1 className="epilogue-title">{ending.title}</h1>
        <div className="start-rule" aria-hidden="true">
          <span />
          <i>✦</i>
          <span />
        </div>
        <div className="epilogue-body">
          {ending.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {lang === 'en' && <p className="i18n-note" data-testid="epilogue-private-note">{t('ep.privateEnNote')}</p>}
          <p className="epilogue-private" data-testid="epilogue-private" lang={lang === 'en' ? 'pt-PT' : undefined}>{privateEpilogue(state)}</p>
        </div>

        <section className="successor-card" data-testid="successor-card" aria-label={t('ep.succLabel')}>
          <p className="section-eyebrow">{successor.kicker}</p>
          <div className="successor-head">
            <Portrait id={successor.portrait} size="lg" showName={false} />
            <div>
              <h2 className="successor-name" data-testid="successor-name">{successor.name}</h2>
              <p className="successor-title">{successor.title}</p>
            </div>
          </div>
          <div className="successor-body">
            {successor.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <h3 className="successor-seeds-title">{t('ep.succSeeds')}</h3>
          <ul className="successor-seeds">
            {successor.seeds.map((sd) => (
              <li key={sd}>{sd}</li>
            ))}
          </ul>
        </section>

        <section className="epilogue-seeds">
          <h2>{isPrecEnding ? t('ep.seedsPrec') : t('ep.seeds')}</h2>
          <ul>
            {ending.seeds.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>

        <section className="epilogue-state">
          <h2>{isPrecEnding ? t('ep.statePrec') : t('ep.state')}</h2>
          <div className="epilogue-grid">
            {METER_KEYS.map((k) => (
              <div key={k} className="epilogue-meter">
                <span>{t(`m.${k}` as I18nKey)}</span>
                <strong>{Math.round(state.meters[k])}</strong>
                <span className="mini-bar"><i style={{ width: `${state.meters[k]}%` }} /></span>
              </div>
            ))}
            {!isPrecEnding && (
              <div className="epilogue-meter">
                <span>{t('ep.treasury')}</span>
                <strong>{Math.round(state.reservas).toLocaleString('pt-PT')}</strong>
                <span className="mini-bar"><i style={{ width: `${Math.max(4, Math.min(100, (state.reservas / 4000) * 100))}%` }} /></span>
              </div>
            )}
          </div>
          <div className="epilogue-casualties">
            <div>
              <span>{t('ep.milDead')}</span>
              <strong>{state.casualties.militares.toLocaleString('pt-PT')}</strong>
            </div>
            <div>
              <span>{t('ep.civDead')}</span>
              <strong>{state.casualties.civis.toLocaleString('pt-PT')}</strong>
            </div>
            <div>
              <span>{t('ep.guerDead')}</span>
              <strong>{state.casualties.guerrilha.toLocaleString('pt-PT')}</strong>
            </div>
          </div>
        </section>

        <section className="epilogue-history">
          <h2>{t('ep.decisions')}</h2>
          <ol lang={lang === 'en' ? 'pt-PT' : undefined}>
            {state.history.map((h, i) => (
              <li key={i}>
                <span>{h.title}</span>
                <em>{h.choiceLabel}</em>
              </li>
            ))}
          </ol>
        </section>

        <div className="epilogue-actions">
          <button type="button" className="btn-primary btn-large" onClick={onNewGame}>
            {t('ep.new')}
          </button>
          {state.guided && onRestartGuided && (
            <button type="button" className="btn-secondary btn-large" onClick={onRestartGuided} data-action="guided-restart">
              {t('st.guided')}
            </button>
          )}
          <button type="button" className="btn-secondary btn-large" onClick={onOpenArchive}>
            {t('ep.archive')}
          </button>
          {onOpenCredits && (
            <button
              type="button"
              className="btn-quiet btn-large"
              onClick={onOpenCredits}
              data-testid="epilogue-open-credits"
            >
              {t('credits.open')}
            </button>
          )}
        </div>
        <p className="epilogue-foot">{isPrecEnding ? t('ep.footerPrec') : t('ep.footerLegacy')}</p>
      </article>
    </main>
  );
}

export type { TurnReport };
