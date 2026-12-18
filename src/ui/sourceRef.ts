import type { Lang } from '../i18n';

const DOSSIER_LABELS: Record<string, { pt: string; en: string }> = {
  '2026-12-16-operations-dossier': { pt: 'Dossier de Operações', en: 'Operations dossier' },
  'operations-dossier': { pt: 'Dossier de Operações', en: 'Operations dossier' },
};

function localizedDossier(slug: string | undefined, lang: Lang): string {
  if (slug && DOSSIER_LABELS[slug]) return DOSSIER_LABELS[slug][lang];
  return lang === 'en' ? 'Historical dossier' : 'Dossier histórico';
}

/**
 * Turn internal dossier citations into short public labels. Raw repository paths
 * never reach the interface; only the dossier name and section are shown.
 */
export function publicSourceRef(sourceRef: string, lang: Lang): string {
  const raw = sourceRef.trim();
  if (!raw) return '';
  const pathRe = /research\/[^\s§]*?\.md\s*([§#][^\s,;]+)?/g;
  let matched = false;
  const replaced = raw.replace(pathRe, (_whole, section: string | undefined) => {
    matched = true;
    const file = raw.match(/research\/(?:history\/)?([^/\s§]+?)\.md/)?.[1];
    const label = localizedDossier(file, lang);
    const sectionText = (section ?? '').replace(/^#/, '§');
    return sectionText ? `${label}, ${sectionText}` : label;
  });
  let out = matched ? replaced : raw;
  if (/research\//.test(out) || /\.md\b/.test(out)) {
    out = out
      .replace(/research\/[^\s,;]*/g, localizedDossier(undefined, lang))
      .replace(/[^\s,;]*\.md\b/g, '');
  }
  return out.replace(/\s+/g, ' ').trim();
}
