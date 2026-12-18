import { useI18n } from '../i18n';
import { CreditLinks } from './CreditLinks';
import { Modal } from './Modal';
import { assetUrl } from './assetUrl';
import { localizedCreditText } from './creditText';

export interface LightboxImage {
  title: string;
  src: string;
  alt: string;
  /** Photographer/source credit (photographs and place photos only; omitted on illustrations). */
  credit?: string;
  /** Localized label shown instead of a photograph credit for illustrations. */
  illustrationLabel?: string;
  sourceUrl?: string;
  licenseUrl?: string;
  changeNote?: string;
}

interface PhotoLightboxProps {
  image: LightboxImage;
  onClose: () => void;
}

/** Full, uncropped image viewer with title, credit, source/licence links and change note. */
export function PhotoLightbox({ image, onClose }: PhotoLightboxProps) {
  const { lang, t } = useI18n();
  const art = Boolean(image.illustrationLabel);
  const titleId = 'photo-lightbox-title';
  const captionText = image.credit ? localizedCreditText(image.credit, lang) : image.illustrationLabel ?? '';
  return (
    <Modal
      labelledBy={titleId}
      onClose={onClose}
      className="lightbox-modal"
      backdropClassName="lightbox-backdrop"
      testId="photo-lightbox"
    >
      <header className="lightbox-head">
        <div>
          <p className="section-eyebrow">{art ? t('lightbox.illustrationKind') : t('lightbox.photoKind')}</p>
          <h2 className="lightbox-title" id={titleId}>
            {image.title}
          </h2>
        </div>
        <button
          type="button"
          className="btn-ghost-dark lightbox-close"
          onClick={onClose}
          aria-label={t('lightbox.close')}
          data-testid="photo-lightbox-close"
        >
          {lang === 'en' ? 'Close ✕' : 'Fechar ✕'}
        </button>
      </header>
      <figure className="lightbox-figure">
        <img
          src={assetUrl(image.src)}
          alt={image.alt}
          className={art ? 'lightbox-art' : undefined}
          data-testid="photo-lightbox-img"
        />
        <figcaption className="lightbox-caption">
          {captionText && <span className="lightbox-credit">{captionText}</span>}
          <CreditLinks
            name={image.title}
            sourceUrl={image.sourceUrl}
            licenseUrl={image.licenseUrl}
            changeNote={image.changeNote}
          />
        </figcaption>
      </figure>
    </Modal>
  );
}
