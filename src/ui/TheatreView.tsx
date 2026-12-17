import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GameState, SceneBlock } from '../sim/types';
import { theatreMapFor, theatreProfileFor } from '../content/era1961/theatre';
import { isExposureBand, outcomeTextFor, progressLineFor, sceneBlocksFor } from '../sim/theatre';
import { SPEAKER_PORTRAITS } from '../content/era1961/portraits';
import { useI18n } from '../i18n';
import { Portrait } from './Portrait';
import { RichText } from './RichText';
import { TheatreMap } from './TheatreMap';

interface TheatreViewProps {
  state: GameState;
  onNext: () => void;
  onOpenTerm: (entryId: string) => void;
}

function Block({ block, onOpenTerm }: { block: SceneBlock; onOpenTerm: (id: string) => void }) {
  const { lang } = useI18n();
  if (block.kind === 'speech') {
    const pid = block.portrait ?? SPEAKER_PORTRAITS[block.speaker ?? ''];
    return (
      <div className="speech-row">
        {pid && <Portrait id={pid} size="md" />}
        <div className="speech-block">
          <div className="speech-head">
            <span className="speech-speaker">{block.speaker}</span>
            {block.role && <span className="speech-role">{block.role}</span>}
          </div>
          <p className="speech-text">
            «<RichText text={block.text} onTerm={onOpenTerm} />»
          </p>
          {lang === 'en' && <span className="sr-only">PT</span>}
        </div>
      </div>
    );
  }
  if (block.kind === 'document' || block.kind === 'report') {
    return (
      <div className="doc-block">
        <p>
          <RichText text={block.text} onTerm={onOpenTerm} />
        </p>
      </div>
    );
  }
  return (
    <p className="narrator-block">
      <RichText text={block.text} onTerm={onOpenTerm} />
    </p>
  );
}

export function TheatreView({ state, onNext, onOpenTerm }: TheatreViewProps) {
  const { lang, t } = useI18n();
  const cue = state.theatreQueue[0];
  const [revealed, setRevealed] = useState(1);
  const [verified, setVerified] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const verifyRef = useRef<HTMLHeadingElement>(null);

  const cueKey = cue ? `${cue.opId}:${cue.sceneId}:${cue.phaseIndex}` : '';
  useEffect(() => {
    setRevealed(1);
    setVerified(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    h1Ref.current?.focus({ preventScroll: true });
  }, [cueKey]);

  // Verification panel: move focus to its heading when skip or the final beat opens it.
  useLayoutEffect(() => {
    if (!verified) return;
    const target = verifyRef.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, [verified]);

  if (!cue) return null;
  const profile = theatreProfileFor(cue.opId);
  const progress = state.operationProgress[cue.opId];
  if (!profile || !progress) return null;
  const scene = profile.scenes[cue.sceneId];
  const phase = profile.phases[cue.phaseIndex];
  const map = theatreMapFor(profile.mapId);
  if (!scene || !phase || !map) return null;

  const outcome = profile.outcomes[progress.grade];
  const outcomeText = outcomeTextFor(profile, progress.grade, progress.exposed);
  const progressLine = progressLineFor(profile, phase, progress.grade, progress.exposed);
  const blocks = sceneBlocksFor(profile, scene, progress.exposed, progress.grade);
  const total = blocks.length;
  const shown = blocks.slice(0, Math.max(1, revealed));
  const ratio = Math.max(1, revealed) / total;
  const activePoints = phase.points.slice(0, Math.max(1, Math.ceil(phase.points.length * ratio)));
  const activeRoutes = phase.routes.slice(0, Math.max(1, Math.ceil(phase.routes.length * ratio)));
  const gradeLabel = t(`th.grades.${progress.grade}` as 'th.grades.historico');
  const riskKey = `th.risk.${isExposureBand(progress.exposureRisk)}` as
    | 'th.risk.baixo'
    | 'th.risk.moderado'
    | 'th.risk.elevado'
    | 'th.risk.critico';

  const advance = () => {
    if (revealed < total) setRevealed((r) => Math.min(total, r + 1));
    else setVerified(true);
  };
  const skip = () => {
    setRevealed(total);
    setVerified(true);
  };

  const statusText = verified ? `${t('th.verify')}. ${t('th.gradeResult')}: ${gradeLabel}` : '';

  return (
    <main id="main-content" tabIndex={-1} className="theatre-screen" ref={topRef}>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{statusText}</div>
      <div className="briefing-heading">
        <p className="section-eyebrow">
          {t('th.eyebrow')} · {scene.eyebrow} · {t('th.phase')} {cue.phaseIndex + 1}/{profile.phases.length}
        </p>
        <h1 className="section-title" ref={h1Ref} tabIndex={-1}>{scene.title}</h1>
        {lang === 'en' && (
          <p className="i18n-note" data-testid="en-note">
            {t('th.enNote')}
          </p>
        )}
        <p className="section-sub">{scene.dateLabel}</p>
      </div>

      <div className="theatre-grid">
        <div className="theatre-map-col">
          <TheatreMap map={map} highlightPoints={activePoints} highlightRoutes={activeRoutes} />
          <p className="theatre-map-caption">{t('th.mapSchematic')}</p>
          <nav className="theatre-rail" aria-label={t('th.timeline')}>
            <ol className="theatre-phases">
              {profile.phases.map((ph, i) => (
                <li
                  key={ph.id}
                  className={`theatre-phase ${i === cue.phaseIndex ? 'is-current' : i < cue.phaseIndex ? 'is-done' : ''}`}
                  data-phase={ph.id}
                >
                  <span className="theatre-phase-dot" aria-hidden="true" />
                  <span className="theatre-phase-title">
                    {t('th.phase')} {i + 1} · {ph.title}
                  </span>
                </li>
              ))}
            </ol>
          </nav>
          <section className="theatre-timeline" data-testid="theatre-timeline" aria-label={t('th.timeline')}>
            <h2>{t('th.timeline')}</h2>
            <ol>
              {profile.phases.map((ph, i) => (
                <li key={ph.id} data-timeline-phase={ph.id}>
                  <strong>
                    {t('th.phase')} {i + 1} · {ph.title}
                  </strong>
                  <span>
                    {ph.points.map((pid) => map.points.find((p) => p.id === pid)?.label ?? pid).join(' · ')}
                  </span>
                  {i === cue.phaseIndex && <p>{progressLineFor(profile, ph, progress.grade, progress.exposed)}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <article className="theatre-stage panel">
          <div className="theatre-scene-blocks" aria-live="polite" aria-relevant="additions">
            {shown.map((b, i) => (
              <Block key={i} block={b} onOpenTerm={onOpenTerm} />
            ))}
          </div>

          {verified ? (
            <section className="theatre-verification" data-testid="theatre-verification" aria-labelledby="theatre-verify-heading">
              <h2 className="panel-title" id="theatre-verify-heading" ref={verifyRef} tabIndex={-1}>{t('th.verify')}</h2>
              <p className="theatre-progress-line" data-testid="theatre-progress-line">
                <strong>{t('th.progress')}:</strong> {progressLine}
              </p>
              <p className="theatre-grade-row">
                <span className="theatre-grade" data-grade={progress.grade}>
                  {t('th.gradeResult')}: <strong>{gradeLabel}</strong>
                </span>
                {progress.alternateHistory && (
                  <span className="alt-badge" data-testid="alternate-history">
                    {t('th.alt')}
                  </span>
                )}
              </p>
              {cue.phaseIndex === profile.phases.length - 1 && (
                <p className="theatre-outcome">
                  <strong>{outcome.title}.</strong> {outcomeText}
                </p>
              )}
              {profile.secrecy === 'secreta' && (
                <div className="theatre-secret">
                  {profile.coverStory && (
                    <p className="theatre-cover" data-testid="theatre-cover">
                      <strong>{t('th.coverStory')}:</strong> {profile.coverStory}
                    </p>
                  )}
                  <p className="theatre-exposure" data-testid="theatre-exposure">
                    <strong>{progress.exposed ? t('th.exposed') : t('th.hidden')}</strong> · {t('th.risk')}: {t(riskKey)}
                  </p>
                </div>
              )}
              <div className="theatre-actions">
                <button type="button" className="btn-primary btn-large" onClick={onNext} data-action="next-theatre">
                  {t('sc.continue')}
                </button>
              </div>
            </section>
          ) : (
            <div className="theatre-actions">
              <button type="button" className="btn-secondary" onClick={skip} data-action="skip-theatre">
                {t('th.skip')}
              </button>
              <button type="button" className="btn-primary btn-large" onClick={advance} data-action="theatre-next-beat">
                {t('sc.next')}
              </button>
            </div>
          )}
        </article>
      </div>
    </main>
  );
}
