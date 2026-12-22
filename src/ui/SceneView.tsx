import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GameState, SceneBlock } from '../sim/types';
import { currentChoice, currentScene } from '../sim/engine';
import { SPEAKER_PORTRAITS } from '../content/era1961/portraits';
import { AIDES, DEFAULT_INTERLUDE, INTERLUDES } from '../content/era1961/interludes';
import { GUIDED_SCENE_CHOICES } from '../content/guided';
import { useI18n, type Lang } from '../i18n';
import { interludeInLang, roleInLang, sceneInLang } from '../content/era1961/en';
import { Portrait } from './Portrait';
import { CharacterIntro } from './CharacterIntro';
import { RichText } from './RichText';
import { followElement } from './scrollFollow';

interface SceneViewProps {
  state: GameState;
  onChoose: (choiceId: string) => void;
  onContinue: () => void;
  onOpenTerm: (entryId: string) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function Block({ block, onOpenTerm, lang }: { block: SceneBlock; onOpenTerm: (id: string) => void; lang: Lang }) {
  if (block.kind === 'speech') {
    const pid = block.portrait ?? SPEAKER_PORTRAITS[block.speaker ?? ''];
    const intro = block.introEntryId ? <CharacterIntro entryId={block.introEntryId} onOpenTerm={onOpenTerm} /> : null;
    return (
      <div className={`speech-row${intro ? ' has-character-intro' : ''}`}>
        {pid && !intro && <Portrait id={pid} size="md" />}
        <div className="speech-block">
          {intro}
          {!intro && (
            <div className="speech-head">
              <span className="speech-speaker">{block.speaker}</span>
              {block.role && <span className="speech-role">{roleInLang(block.role, lang)}</span>}
            </div>
          )}
          <p className="speech-text">
            «<RichText text={block.text} onTerm={onOpenTerm} />»
          </p>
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

export function SceneView({ state, onChoose, onContinue, onOpenTerm }: SceneViewProps) {
  const { lang, t } = useI18n();
  const rawScene = currentScene(state);
  const choice = currentChoice(state);
  const guided = state.guided === true;
  const [revealed, setRevealed] = useState(1);
  const [outcomeStep, setOutcomeStep] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const lastBlockRef = useRef<HTMLDivElement>(null);
  const choicesRef = useRef<HTMLDivElement>(null);
  const guidedRef = useRef<HTMLButtonElement>(null);
  const interludeRef = useRef<HTMLHeadingElement>(null);
  const outcomeRef = useRef<HTMLHeadingElement>(null);

  const sceneId = rawScene?.id ?? '';
  const loc = rawScene ? sceneInLang(rawScene, lang) : null;
  const visibleBlocks = (loc?.scene.blocks ?? []).filter((block) => !block.when || block.when(state));
  const blockCount = visibleBlocks.length;
  const chosenId = choice?.id ?? null;

  useEffect(() => {
    setRevealed(1);
    setOutcomeStep(0);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [sceneId, state.sceneIndex]);

  useEffect(() => {
    if (state.chosenChoiceId) setOutcomeStep(0);
  }, [state.chosenChoiceId]);

  // Beat reveal: keep the reading position and announce the newest beat through the live container.
  // When the last beat is revealed, move focus to choices or the guided CTA (never leave it on body).
  useLayoutEffect(() => {
    if (!rawScene) return;
    if (revealed > 1) followElement(lastBlockRef.current);
    if (revealed >= blockCount) {
      if (guided) guidedRef.current?.focus({ preventScroll: true });
      else choicesRef.current?.focus({ preventScroll: true });
      if (revealed > 1) followElement(guided ? guidedRef.current : choicesRef.current, 'start');
    }
  }, [revealed, blockCount, guided, rawScene]);

  // Interlude and outcome panels: focus their headings when they appear.
  useLayoutEffect(() => {
    if (!chosenId) return;
    const target = outcomeStep === 0 ? interludeRef.current : outcomeRef.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    followElement(target, 'start');
  }, [chosenId, outcomeStep]);

  if (!rawScene || !loc) return null;
  const scene = loc.scene;
  const inter = INTERLUDES[scene.id] ?? DEFAULT_INTERLUDE;
  const interlude = interludeInLang(scene, lang, inter);
  const chosen = choice ? scene.choices.find((c) => c.id === choice.id) ?? choice : null;
  const guidedChoice =
    scene.choices.find((c) => c.id === GUIDED_SCENE_CHOICES[rawScene.id]) ?? scene.choices[0] ?? null;
  const statusText = chosen
    ? outcomeStep === 0
      ? `${t('sc.interludeStatus')}: ${interlude.days}`
      : `${t('sc.outcomeStatus')}: ${scene.title}`
    : '';

  // ----- Interlude "some days later" + consequence (not an automatic report) -----
  if (chosen) {
    const who = inter.who;
    const person = AIDES[who];
    const days = interlude.days;
    const interLine = interlude.line;
    const decisionLine = guided ? (
      <p className="guided-decision" data-testid="guided-decision">
        <span>{t('gd.historyDecision')}:</span> {chosen.label}
      </p>
    ) : null;
    return (
      <main id="main-content" tabIndex={-1} className="scene-screen" ref={topRef}>
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{statusText}</div>
        {lang === 'en' && !loc.translated && <p className="i18n-note" data-testid="en-note">{t('sc.enNote')}</p>}
        {lang === 'en' && !interlude.translated && (
          <p className="i18n-note" data-testid="interlude-fallback">{t('sc.interludeEnNote')}</p>
        )}
        {outcomeStep === 0 ? (
          <article className="interlude-card" key="interlude" aria-labelledby="interlude-heading">
            <h2 className="interlude-days" id="interlude-heading" ref={interludeRef} tabIndex={-1}>{days}</h2>
            <div className="scene-ornament" aria-hidden="true">
              <span />
              <i>◆</i>
              <span />
            </div>
            <div className="interlude-body">
              <Portrait id={who} size="lg" />
              <div className="interlude-text">
                <p className="speech-speaker">{person.name}</p>
                <p className="speech-role">{roleInLang(person.role, lang)}</p>
                {decisionLine}
                <p className="interlude-line">«{chosen.aideLine ?? interLine}»</p>
                <div className="interlude-actions">
                  <button
                    type="button"
                    className="btn-primary btn-large"
                    onClick={() => setOutcomeStep(1)}
                    data-action="interlude-continue"
                  >
                    {t('sc.continue')}
                  </button>
                </div>
              </div>
            </div>
          </article>
        ) : (
          <article className="outcome-panel outcome-dramatic" aria-labelledby="outcome-heading">
            <h2 className="outcome-kicker" id="outcome-heading" ref={outcomeRef} tabIndex={-1}>
              {days} · {scene.title}
            </h2>
            {decisionLine}
            <p className="outcome-text">
              <RichText text={chosen.outcome} onTerm={onOpenTerm} />
            </p>
            <div className="outcome-actions">
              <button type="button" className="btn-primary btn-large" onClick={onContinue} data-action="continue">
                {t('sc.continue')}
              </button>
            </div>
          </article>
        )}
      </main>
    );
  }

  // ----- Scene played beat by beat (Suzerain-style) -----
  const shown = visibleBlocks.slice(0, revealed);
  const hasMore = revealed < visibleBlocks.length;

  return (
    <main id="main-content" tabIndex={-1} className="scene-screen" ref={topRef}>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{statusText}</div>
      {lang === 'en' && !loc.translated && <p className="i18n-note" data-testid="en-note">{t('sc.enNote')}</p>}
      <article className="scene-card" key={scene.id}>
        <header className="scene-head">
          <p className="scene-eyebrow">
            {scene.eyebrow ?? t('sc.defaultEyebrow')}
            {state.sceneQueue.length > 1
              ? ` · ${t('sc.cueWord')} ${state.sceneIndex + 1} ${t('sc.of')} ${state.sceneQueue.length}`
              : ''}
          </p>
          <p className="scene-date">{scene.dateLabel}</p>
          <h1 className="scene-title">{scene.title}</h1>
          <div className="scene-ornament" aria-hidden="true">
            <span />
            <i>◆</i>
            <span />
          </div>
        </header>

        <div className="scene-blocks" aria-live="polite" aria-relevant="additions">
          {shown.map((b, i) => (
            <div key={i} ref={i === shown.length - 1 ? lastBlockRef : undefined} className="beat">
              <Block block={b} onOpenTerm={onOpenTerm} lang={lang} />
            </div>
          ))}
        </div>

        {hasMore && (
          <div className="beat-cta">
            <button
              type="button"
              className="btn-secondary btn-large beat-btn"
              onClick={() => setRevealed((r) => Math.min(visibleBlocks.length, r + 1))}
              data-action="next-beat"
            >
              {t('sc.next')}
            </button>
            <span className="beat-hint">{t('sc.hint')}</span>
          </div>
        )}

        {!hasMore && guided && guidedChoice && (
          <div className="guided-scene-cta" data-testid="guided-scene-cta">
            <p className="guided-scene-note">{t('gd.sceneNote')}</p>
            <button
              ref={guidedRef}
              type="button"
              className="btn-primary btn-large"
              onClick={() => onChoose(guidedChoice.id)}
              data-action="guided-choose"
              data-choice={guidedChoice.id}
            >
              {t('gd.follow')}
            </button>
          </div>
        )}

        {!hasMore && !guided && (
          <div className="choices" role="group" aria-label={t('sc.choices')} ref={choicesRef} tabIndex={-1}>
            <p className="choices-label">{t('sc.decision')}</p>
            {scene.choices.map((c, i) => (
              <button key={c.id} type="button" className="choice-btn" onClick={() => onChoose(c.id)} data-choice={c.id}>
                <span className="choice-letter">{LETTERS[i] ?? '•'}</span>
                <span className="choice-label">{c.label}</span>
                <span className="choice-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        )}
      </article>
    </main>
  );
}
