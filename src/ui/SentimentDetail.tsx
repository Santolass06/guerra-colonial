import { useI18n } from '../i18n';

/** Focusable, keyboard-accessible explanation for a historical sentiment. */
export function SentimentDetail({ name, blurb }: { name: string; blurb: string }) {
  const { t } = useI18n();
  return (
    <details className="sentiment-help">
      <summary aria-label={`${name} — ${t('br.sentimentExplain')}`}>{t('br.sentimentWhy')}</summary>
      <p className="sentiment-blurb">{blurb}</p>
    </details>
  );
}
