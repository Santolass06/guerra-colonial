import { useRef, useState } from 'react';
import { CODEX, type CodexEntry } from '../content/era1961/codex';
import { codexInLang } from '../content/era1961/enCodex';
import { CODEX_PORTRAITS } from '../content/era1961/portraits';
import { CODEX_PLACES, PLACES } from '../content/era1961/places';
import { Modal } from './Modal';
import { CreditLinks } from './CreditLinks';
import { assetUrl } from './assetUrl';
import { PhotoLightbox } from './PhotoLightbox';
import { Portrait } from './Portrait';
import { RichText } from './RichText';
import { localizedCreditText } from './creditText';
import { useI18n } from '../i18n';

const CATEGORIES: CodexEntry['category'][] = ['Pessoas', 'Instituições e termos', 'Cronologia e lugares'];

interface ArchiveProps {
  onClose: () => void;
  initialEntryId?: string | null;
}

export function Archive({ onClose, initialEntryId }: ArchiveProps) {
  const { lang, t } = useI18n();
  const initial = initialEntryId ? CODEX.find((c) => c.id === initialEntryId) : undefined;
  const [category, setCategory] = useState<CodexEntry['category']>(initial?.category ?? 'Pessoas');
  const [selectedId, setSelectedId] = useState<string>(initial?.id ?? CODEX[0].id);
  const [placeZoomOpen, setPlaceZoomOpen] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const items = CODEX.filter((c) => c.category === category).map((c) => codexInLang(c, lang).entry);
  const rawSelected = CODEX.find((c) => c.id === selectedId) ?? CODEX.find((c) => c.category === category);
  const selectedLoc = rawSelected ? codexInLang(rawSelected, lang) : undefined;
  const selected = selectedLoc?.entry;
  const portraitKey = selected ? CODEX_PORTRAITS[selected.id] : undefined;
  const place = selected ? PLACES[CODEX_PLACES[selected.id] ?? ''] : undefined;

  const selectCategory = (index: number) => {
    const c = CATEGORIES[index];
    setCategory(c);
    const first = CODEX.find((x) => x.category === c);
    if (first) setSelectedId(first.id);
  };

  const goToEntry = (id: string) => {
    const entry = CODEX.find((c) => c.id === id);
    if (!entry) return;
    setCategory(entry.category);
    setSelectedId(entry.id);
  };

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    let next: number;
    if (e.key === 'ArrowRight') next = (index + 1) % CATEGORIES.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + CATEGORIES.length) % CATEGORIES.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = CATEGORIES.length - 1;
    else return;
    e.preventDefault();
    selectCategory(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <Modal labelledBy="archive-title" onClose={onClose} className="archive-modal" backdropClassName="archive-backdrop" testId="archive-modal">
      <div className="archive-head">
        <div>
          <p className="section-eyebrow">{t('arc.eyebrow')}</p>
          <h2 className="archive-title" id="archive-title">
            {t('arc.title')}
          </h2>
        </div>
        <button type="button" className="btn-ghost-dark" onClick={onClose} aria-label={t('arc.close')}>
          {lang === 'en' ? 'Close ✕' : 'Fechar ✕'}
        </button>
      </div>
      <div className="archive-tabs" role="tablist" aria-label={t('arc.tabsLabel')}>
        {CATEGORIES.map((c, i) => (
          <button
            key={c}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`archive-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={category === c}
            aria-controls="archive-panel"
            tabIndex={category === c ? 0 : -1}
            className={`archive-tab ${category === c ? 'is-active' : ''}`}
            onClick={() => selectCategory(i)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {t((`arc.tab${i}`) as 'arc.tab0' | 'arc.tab1' | 'arc.tab2')}
          </button>
        ))}
      </div>
      {lang === 'en' && selectedLoc && !selectedLoc.translated && <p className="i18n-note" data-testid="en-note">{t('arc.enNote')}</p>}
      <div className="archive-body" id="archive-panel" role="tabpanel" aria-labelledby={`archive-tab-${CATEGORIES.indexOf(category)}`}>
        <nav className="archive-list" aria-label={t('arc.list')}>
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              className={`archive-item ${selected?.id === it.id ? 'is-active' : ''}`}
              aria-current={selected?.id === it.id ? 'true' : undefined}
              onClick={() => setSelectedId(it.id)}
            >
              <strong>{it.name}</strong>
              <span>{it.kicker}</span>
            </button>
          ))}
        </nav>
        {selected && (
          <article className="archive-entry" aria-live="polite" key={selected.id}>
            <div className="archive-entry-head">
              {portraitKey && <Portrait id={portraitKey} size="lg" showName={false} showLinks />}
              <div>
                <p className="archive-kicker">{selected.kicker}</p>
                <h3>{selected.name}</h3>
              </div>
            </div>
            {selected.paragraphs.map((p, i) => (
              <p key={i}>
                <RichText text={p} onTerm={goToEntry} allowWikiLinks />
              </p>
            ))}
            {selected.media && selected.media.length > 0 && (
              <div className="media-credit" data-testid="media-credit">
                <p className="media-credit-title">{t('arc.sources')}</p>
                {selected.media.map((m) => (
                  <p key={m.url} className="media-credit-item">
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${m.label} (${t('credits.newTab')})`}
                    >
                      {m.label} ↗
                    </a>
                    <span>{m.credit}</span>
                  </p>
                ))}
              </div>
            )}
            {place && (
              <>
                <figure className="place-photo">
                  <button
                    type="button"
                    className="place-photo-zoom"
                    onClick={() => setPlaceZoomOpen(true)}
                    aria-label={`${t('lightbox.zoomPlace')}: ${place.name}`}
                    aria-haspopup="dialog"
                    title={t('lightbox.hint')}
                    data-testid="place-zoom"
                  >
                    <img src={assetUrl(place.src)} alt={place.name} loading="lazy" />
                    <span className="photo-zoom-cue" aria-hidden="true">
                      {t('lightbox.cue')} ⤢
                    </span>
                  </button>
                  <figcaption>
                    {place.name} · <span>{localizedCreditText(place.credit, lang)}</span>
                    <CreditLinks
                      name={place.name}
                      sourceUrl={place.sourceUrl}
                      licenseUrl={place.licenseUrl}
                      changeNote={place.changeNote}
                    />
                  </figcaption>
                </figure>
                {placeZoomOpen && (
                  <PhotoLightbox
                    image={{
                      title: place.name,
                      src: place.src,
                      alt: place.name,
                      credit: place.credit,
                      sourceUrl: place.sourceUrl,
                      licenseUrl: place.licenseUrl,
                      changeNote: place.changeNote,
                    }}
                    onClose={() => setPlaceZoomOpen(false)}
                  />
                )}
              </>
            )}
            {selected.fiction && (
              <p className="archive-fiction">
                <strong>{t('arc.fiction')}</strong> {selected.fiction}
              </p>
            )}
          </article>
        )}
      </div>
    </Modal>
  );
}
