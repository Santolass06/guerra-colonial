import { useState } from 'react';
import { PORTRAITS } from '../content/era1961/portraits';
import { useI18n } from '../i18n';
import { CreditLinks } from './CreditLinks';
import { PhotoLightbox } from './PhotoLightbox';
import { assetUrl } from './assetUrl';
import { localizedCreditText } from './creditText';

interface PortraitProps {
  id: string;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
  /** Show source/licence links and change note under the credit (Archive entry); off for inline scene portraits. */
  showLinks?: boolean;
  className?: string;
  entryId?: string;
  onOpenEntry?: (entryId: string) => void;
}

/**
 * Portrait card: real photographs (freely licensed) carry their credit underneath;
 * illustrations (fictional characters or real people without a free photo) never do.
 * The image opens a full-size lightbox (name, credit/illustration label, source/licence links).
 */
export function Portrait({ id, size = 'md', showName = false, showLinks = false, className, entryId, onOpenEntry }: PortraitProps) {
  const { lang, t } = useI18n();
  const [zoomOpen, setZoomOpen] = useState(false);
  const p = PORTRAITS[id];
  if (!p) return null;
  const art = Boolean(p.illustration);
  const alt =
    lang === 'en'
      ? art
        ? `Illustration of ${p.name}`
        : `Portrait of ${p.name}`
      : art
        ? `Ilustração de ${p.name}`
        : `Retrato de ${p.name}`;
  const illustrationLabel = p.fictional
    ? lang === 'en'
      ? 'Fictional character · illustration'
      : 'Personagem ficcional · ilustração'
    : lang === 'en'
      ? 'Illustration'
      : 'Ilustração';
  const zoomLabel = `${t(art ? 'lightbox.zoomIllustration' : 'lightbox.zoomPortrait')}: ${p.name}`;
  const archiveOpen = Boolean(entryId && onOpenEntry);
  const openLabel = archiveOpen ? `${p.name}: ${t('tb.archive')}` : zoomLabel;
  return (
    <>
      <figure className={`portrait portrait-${size} ${className ?? ''}`} data-portrait={id}>
        <button
          type="button"
          className={archiveOpen ? 'portrait-archive' : 'portrait-zoom'}
          onClick={() => {
            if (entryId && onOpenEntry) onOpenEntry(entryId);
            else setZoomOpen(true);
          }}
          aria-label={openLabel}
          aria-haspopup="dialog"
          title={archiveOpen ? t('tb.archive') : t('lightbox.hint')}
          data-testid={archiveOpen ? 'portrait-archive' : 'portrait-zoom'}
          data-portrait-zoom={archiveOpen ? undefined : id}
          data-portrait-archive={archiveOpen ? entryId : undefined}
        >
          {p.src ? (
            <img src={assetUrl(p.src)} alt={alt} loading="lazy" className={art ? 'portrait-art' : undefined} />
          ) : (
            <span
              className="portrait-illustration"
              style={{ ['--tone' as string]: p.tone }}
              role="img"
              aria-label={lang === 'en' ? `Illustration of ${p.name}` : `Ilustração de ${p.name}`}
            >
              <svg viewBox="0 0 120 140" aria-hidden="true">
                <defs>
                  <pattern id={`hatch-${p.id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                    <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(0,0,0,0.14)" strokeWidth="1.2" />
                  </pattern>
                </defs>
                <rect width="120" height="140" fill="var(--tone)" />
                <rect width="120" height="140" fill={`url(#hatch-${p.id})`} />
                <circle cx="60" cy="52" r="30" fill="rgba(247,240,224,0.16)" stroke="rgba(217,192,138,0.7)" strokeWidth="1.5" />
                <path d="M28 140 C30 102 44 90 60 90 C76 90 90 102 92 140 Z" fill="rgba(20,16,12,0.35)" />
                <text x="60" y="60" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="700" fontSize="24" fill="#f3e8d0">
                  {p.initials}
                </text>
              </svg>
            </span>
          )}
          {archiveOpen ? (
            <span className="archive-cue" aria-hidden="true">{t('tb.archive')}</span>
          ) : (
            <span className="zoom-cue" aria-hidden="true">⤢</span>
          )}
        </button>
        <figcaption>
          {showName && <span className="portrait-name">{p.name}</span>}
          {p.credit ? (
            <span className="portrait-credit">{localizedCreditText(p.credit, lang)}</span>
          ) : (
            <span className="portrait-credit portrait-illustration-label">{illustrationLabel}</span>
          )}
          {showLinks && !art && p.credit && (
            <CreditLinks
              name={p.name}
              sourceUrl={p.sourceUrl}
              licenseUrl={p.licenseUrl}
              changeNote={p.changeNote}
            />
          )}
        </figcaption>
      </figure>
      {zoomOpen && !archiveOpen && p.src && (
        <PhotoLightbox
          image={{
            title: p.name,
            src: p.src,
            alt,
            credit: p.credit,
            illustrationLabel: art ? illustrationLabel : undefined,
            sourceUrl: p.sourceUrl,
            licenseUrl: p.licenseUrl,
            changeNote: p.changeNote,
          }}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </>
  );
}
