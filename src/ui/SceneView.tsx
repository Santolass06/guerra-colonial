import { useEffect, useRef, useState } from 'react';
import type { GameState, SceneBlock } from '../sim/types';
import { currentChoice, currentScene } from '../sim/engine';
import { SPEAKER_PORTRAITS } from '../content/era1961/portraits';
import { AIDES, DEFAULT_INTERLUDE, INTERLUDES } from '../content/era1961/interludes';
import { GUIDED_SCENE_CHOICES } from '../content/guided';
import { useI18n } from '../i18n';
import { sceneInLang } from '../content/era1961/en';
import { Portrait } from './Portrait';
import { RichText } from './RichText';

interface SceneViewProps {
  state: GameState;
  onChoose: (choiceId: string) => void;
  onContinue: () => void;
  onOpenTerm: (entryId: string) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function Block({ block, onOpenTerm }: { block: SceneBlock; onOpenTerm: (id: string) => void }) {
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

  const sceneId = rawScene?.id ?? '';
  useEffect(() => {
    setRevealed(1);
    setOutcomeStep(0);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [sceneId, state.sceneIndex]);

  useEffect(() => {
    if (state.chosenChoiceId) setOutcomeStep(0);
  }, [state.chosenChoiceId]);

  useEffect(() => {
    if (revealed > 1) lastBlockRef.current?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  }, [revealed]);

  if (!rawScene) return null;
  const loc = sceneInLang(rawScene, lang);
  const scene = loc.scene;
  const interludeEn = loc.interlude;
  const chosen = choice ? scene.choices.find((c) => c.id === choice.id) ?? choice : null;
  const guidedChoice =
    scene.choices.find((c) => c.id === GUIDED_SCENE_CHOICES[rawScene.id]) ?? scene.choices[0] ?? null;

  // ----- Interlude "some days later" + consequence (not an automatic report) -----
  if (chosen) {
    const inter = INTERLUDES[scene.id] ?? DEFAULT_INTERLUDE;
    const who = inter.who;
    const person = AIDES[who];
    const days = scene.daysLater ?? interludeEn?.days ?? inter.days;
    const interLine = interludeEn?.line ?? inter.line;
    const decisionLine = guided ? (
      <p className="guided-decision" data-testid="guided-decision">
        <span>{t('gd.historyDecision')}:</span> {chosen.label}
      </p>
    ) : null;
    return (
      <main id="main-content" tabIndex={-1} className="scene-screen" ref={topRef}>
        {lang === 'en' && !loc.translated && <p className="i18n-note" data-testid="en-note">{t('sc.enNote')}</p>}
        {outcomeStep === 0 ? (
          <article className="interlude-card" key="interlude">
            <p className="interlude-days">{days}</p>
            <div className="scene-ornament" aria-hidden="true">
              <span />
              <i>◆</i>
              <span />
            </div>
            <div className="interlude-body">
              <Portrait id={who} size="lg" />
              <div className="interlude-text">
                <p className="speech-speaker">{person.name}</p>
                <p className="speech-role">{person.role}</p>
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
          <article className="outcome-panel outcome-dramatic" role="status">
            <p className="outcome-kicker">
              {days} · {scene.title}
            </p>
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
  const shown = scene.blocks.slice(0, revealed);
  const hasMore = revealed < scene.blocks.length;

  return (
    <main id="main-content" tabIndex={-1} className="scene-screen" ref={topRef}>
        {lang === 'en' && !loc.translated && <p className="i18n-note" data-testid="en-note">{t('sc.enNote')}</p>}
      <article className="scene-card" key={scene.id}>
        <header className="scene-head">
          <p className="scene-eyebrow">{scene.eyebrow ?? t('sc.defaultEyebrow')}</p>
          <p className="scene-date">{scene.dateLabel}</p>
          <h1 className="scene-title">{scene.title}</h1>
          <div className="scene-ornament" aria-hidden="true">
            <span />
            <i>◆</i>
            <span />
          </div>
        </header>

        <div className="scene-blocks">
          {shown.map((b, i) => (
            <div key={i} ref={i === shown.length - 1 ? lastBlockRef : undefined} className="beat">
              <Block block={b} onOpenTerm={onOpenTerm} />
            </div>
          ))}
        </div>

        {hasMore && (
          <div className="beat-cta">
            <button
              type="button"
              className="btn-secondary btn-large beat-btn"
              onClick={() => setRevealed((r) => Math.min(scene.blocks.length, r + 1))}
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
          <div className="choices" role="group" aria-label={t('sc.choices')}>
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
