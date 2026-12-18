import { useI18n } from '../i18n';
import { localizedCreditText } from './creditText';

interface CreditLinksProps {
  name: string;
  sourceUrl?: string;
  licenseUrl?: string;
  changeNote?: string;
}

/** Subtle source/licence links and optional change note shown with a photograph credit. */
export function CreditLinks({ name, sourceUrl, licenseUrl, changeNote }: CreditLinksProps) {
  const { lang, t } = useI18n();
  if (!sourceUrl && !licenseUrl && !changeNote) return null;
  const newTab = `(${t('credits.newTab')})`;
  return (
    <>
      {(sourceUrl || licenseUrl) && (
        <span className="credit-links">
          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('credits.sourceAria')}: ${name} ${newTab}`}
            >
              {t('credits.source')} ↗
            </a>
          )}
          {licenseUrl && (
            <a
              href={licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('credits.licenceAria')}: ${name} ${newTab}`}
            >
              {t('credits.licence')} ↗
            </a>
          )}
        </span>
      )}
      {changeNote && <span className="credit-change">{localizedCreditText(changeNote, lang)}</span>}
    </>
  );
}
