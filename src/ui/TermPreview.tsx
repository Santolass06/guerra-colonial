import { createPortal } from 'react-dom';
import { CODEX } from '../content/era1961/codex';
import { codexInLang } from '../content/era1961/enCodex';
import { CODEX_PLACES, PLACES } from '../content/era1961/places';
import { CODEX_PORTRAITS, PORTRAITS } from '../content/era1961/portraits';
import { useI18n } from '../i18n';
import { assetUrl } from './assetUrl';

export interface TermPreviewAnchor {
  top: number;
  bottom: number;
  left: number;
}

export interface TermPreviewPosition {
  left: number;
  top: number;
  width: number;
}

export function termPreviewPosition(
  anchor: TermPreviewAnchor,
  viewportWidth: number,
  viewportHeight: number,
): TermPreviewPosition {
  const width = Math.min(352, Math.max(0, viewportWidth - 24));
  const height = Math.min(280, Math.max(0, viewportHeight - 24));
  const left = Math.min(Math.max(12, anchor.left), Math.max(12, viewportWidth - width - 12));
  const below = anchor.bottom + 8;
  const top = below + height <= viewportHeight - 12 ? below : Math.max(12, anchor.top - height - 8);
  return { left, top, width };
}

interface TermPreviewProps {
  id: string;
  entryId: string;
  anchor: TermPreviewAnchor;
}

export function TermPreview({ id, entryId, anchor }: TermPreviewProps) {
  const { lang, t } = useI18n();
  const raw = CODEX.find((entry) => entry.id === entryId);
  if (!raw) return null;
  const localized = codexInLang(raw, lang).entry;
  const portrait = PORTRAITS[CODEX_PORTRAITS[raw.id] ?? ''];
  const place = PLACES[CODEX_PLACES[raw.id] ?? ''];
  const image = place ?? portrait;
  const position = termPreviewPosition(anchor, window.innerWidth, window.innerHeight);
  return createPortal(
    <aside
      id={id}
      role="tooltip"
      className={`term-preview ${image ? 'has-media' : ''}`}
      data-testid="term-preview"
      data-entry-id={raw.id}
      style={{ left: position.left, top: position.top, width: position.width }}
    >
      {image && (
        <img
          className="term-preview-media"
          src={assetUrl(image.src)}
          alt=""
          aria-hidden="true"
        />
      )}
      <div className="term-preview-copy">
        <p className="term-preview-kicker">{localized.kicker}</p>
        <strong className="term-preview-title">{localized.name}</strong>
        <p className="term-preview-text">{localized.paragraphs[0]}</p>
        <span className="term-preview-action">{t('tb.archive')} →</span>
      </div>
    </aside>,
    document.body,
  );
}
