import { useEffect, useRef } from 'react';
import type { GameState, SceneBlock } from '../sim/types';
import { currentChoice, currentScene } from '../sim/engine';

interface SceneViewProps {
  state: GameState;
  onChoose: (choiceId: string) => void;
  onContinue: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function Block({ block }: { block: SceneBlock }) {
  if (block.kind === 'speech') {
    return (
      <div className="speech-block">
        <div className="speech-head">
          <span className="speech-speaker">{block.speaker}</span>
          {block.role && <span className="speech-role">{block.role}</span>}
        </div>
        <p className="speech-text">«{block.text}»</p>
      </div>
    );
  }
  if (block.kind === 'document' || block.kind === 'report') {
    return (
      <div className="doc-block">
        <p>{block.text}</p>
      </div>
    );
  }
  return <p className="narrator-block">{block.text}</p>;
}

export function SceneView({ state, onChoose, onContinue }: SceneViewProps) {
  const scene = currentScene(state);
  const choice = currentChoice(state);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [scene?.id, state.sceneIndex]);

  if (!scene) {
    return null;
  }

  return (
    <main className="scene-screen" ref={topRef}>
      <article className="scene-card" key={scene.id}>
        <header className="scene-head">
          <p className="scene-eyebrow">{scene.eyebrow ?? 'Conselho de Ministros'}</p>
          <p className="scene-date">{scene.dateLabel}</p>
          <h1 className="scene-title">{scene.title}</h1>
          <div className="scene-ornament" aria-hidden="true">
            <span />
            <i>◆</i>
            <span />
          </div>
        </header>

        <div className="scene-blocks">
          {scene.blocks.map((b, i) => (
            <Block key={i} block={b} />
          ))}
        </div>

        {!choice && (
          <div className="choices" role="group" aria-label="Decisões">
            <p className="choices-label">A decisão é sua</p>
            {scene.choices.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className="choice-btn"
                onClick={() => onChoose(c.id)}
                data-choice={c.id}
              >
                <span className="choice-letter">{LETTERS[i] ?? '•'}</span>
                <span className="choice-label">{c.label}</span>
                <span className="choice-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        )}

        {choice && (
          <div className="outcome-panel" role="status">
            <p className="outcome-kicker">Consequência</p>
            <p className="outcome-text">{choice.outcome}</p>
            <div className="outcome-actions">
              <button type="button" className="btn-primary btn-large" onClick={onContinue} data-action="continue">
                Continuar →
              </button>
            </div>
          </div>
        )}
      </article>
    </main>
  );
}
