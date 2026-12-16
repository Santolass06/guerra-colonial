import { useEffect, useState } from 'react';
import { CODEX, type CodexEntry } from '../content/era1961/codex';

const CATEGORIES: CodexEntry['category'][] = ['Pessoas', 'Instituições e termos', 'Cronologia e lugares'];

export function Archive({ onClose }: { onClose: () => void }) {
  const [category, setCategory] = useState<CodexEntry['category']>('Pessoas');
  const [selectedId, setSelectedId] = useState<string>(CODEX[0].id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const items = CODEX.filter((c) => c.category === category);
  const selected = CODEX.find((c) => c.id === selectedId) ?? items[0];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Arquivo histórico" onClick={onClose}>
      <div className="archive-modal" onClick={(e) => e.stopPropagation()}>
        <header className="archive-head">
          <div>
            <p className="section-eyebrow">Arquivo</p>
            <h2 className="archive-title">Pessoas, instituições e lugares</h2>
          </div>
          <button type="button" className="btn-ghost-dark" onClick={onClose} aria-label="Fechar arquivo">
            Fechar ✕
          </button>
        </header>
        <div className="archive-tabs" role="tablist">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              className={`archive-tab ${category === c ? 'is-active' : ''}`}
              onClick={() => {
                setCategory(c);
                const first = CODEX.find((x) => x.category === c);
                if (first) setSelectedId(first.id);
              }}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="archive-body">
          <nav className="archive-list" aria-label="Entradas">
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                className={`archive-item ${selected?.id === it.id ? 'is-active' : ''}`}
                onClick={() => setSelectedId(it.id)}
              >
                <strong>{it.name}</strong>
                <span>{it.kicker}</span>
              </button>
            ))}
          </nav>
          {selected && (
            <article className="archive-entry">
              <p className="archive-kicker">{selected.kicker}</p>
              <h3>{selected.name}</h3>
              {selected.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {selected.fiction && (
                <p className="archive-fiction">
                  <strong>Ficção / história alternativa:</strong> {selected.fiction}
                </p>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
