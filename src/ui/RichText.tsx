import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { CODEX, type CodexEntry } from '../content/era1961/codex';
import { useI18n } from '../i18n';
import { TermPreview, type TermPreviewAnchor } from './TermPreview';

/** Terms that become clickable inside prose. Curated: entries with `aliases`. */
const ALIAS_TO_ID: { alias: string; id: string }[] = CODEX.flatMap((e: CodexEntry) =>
  (e.aliases ?? []).map((a) => ({ alias: a, id: e.id })),
).sort((a, b) => b.alias.length - a.alias.length);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const TERM_RE = ALIAS_TO_ID.length
  ? new RegExp(`(?<![A-Za-zÀ-ÿ])(${ALIAS_TO_ID.map((a) => escapeRegExp(a.alias)).join('|')})(?![A-Za-zÀ-ÿ])`, 'gi')
  : null;
const ALIAS_MAP = new Map(ALIAS_TO_ID.map((a) => [a.alias.toLowerCase(), a.id]));

interface RichTextProps {
  text: string;
  onTerm?: (entryId: string) => void;
  /** Also parse explicit wiki-style links [[id]] or [[id|label]]. */
  allowWikiLinks?: boolean;
  className?: string;
}

/**
 * Renders prose with clickable terminology (opens the Archive) and, in Archive entries,
 * explicit cross-references written as [[entry-id]] or [[entry-id|label]].
 */
export function RichText({ text, onTerm, allowWikiLinks = false, className }: RichTextProps) {
  const { t } = useI18n();
  const previewId = useId();
  const [preview, setPreview] = useState<{ entryId: string; anchor: TermPreviewAnchor } | null>(null);
  const showPreview = useCallback(
    (entryId: string, element: HTMLElement, keyboard = false) => {
      if (allowWikiLinks) return;
      if (!keyboard && typeof window.matchMedia === 'function' && !window.matchMedia('(hover: hover)').matches) return;
      const rect = element.getBoundingClientRect();
      setPreview({ entryId, anchor: { top: rect.top, bottom: rect.bottom, left: rect.left } });
    },
    [allowWikiLinks],
  );
  const hidePreview = useCallback(() => setPreview(null), []);

  useEffect(() => {
    if (!preview) return;
    const close = () => setPreview(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [preview]);

  const nodes = useMemo<ReactNode[]>(() => {
    const out: ReactNode[] = [];
    let key = 0;
    const wikiRe = allowWikiLinks ? /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g : null;
    const link = (id: string, label: string, kind: string) => {
      const entry = CODEX.find((c) => c.id === id);
      if (!entry || !onTerm) return label;
      return (
        <button
          key={`${kind}-${key++}`}
          type="button"
          className="term-link"
          aria-describedby={preview?.entryId === id ? previewId : undefined}
          onMouseEnter={(event) => showPreview(id, event.currentTarget)}
          onMouseLeave={(event) => {
            if (document.activeElement !== event.currentTarget) hidePreview();
          }}
          onFocus={(event) => showPreview(id, event.currentTarget, true)}
          onBlur={hidePreview}
          onClick={() => {
            hidePreview();
            onTerm(id);
          }}
          aria-label={`${label}: ${t('tb.archive')} — ${entry.name}`}
        >
          {label}
        </button>
      );
    };

    // Split on wiki links first when enabled.
    const segments: { text: string; wikiId?: string; wikiLabel?: string }[] = [];
    if (wikiRe) {
      let last = 0;
      let m: RegExpExecArray | null;
      while ((m = wikiRe.exec(text)) !== null) {
        if (m.index > last) segments.push({ text: text.slice(last, m.index) });
        segments.push({ text: '', wikiId: m[1], wikiLabel: m[2] ?? (CODEX.find((c) => c.id === m![1])?.name ?? m[1]) });
        last = m.index + m[0].length;
      }
      if (last < text.length) segments.push({ text: text.slice(last) });
    } else {
      segments.push({ text });
    }

    for (const seg of segments) {
      if (seg.wikiId) {
        out.push(link(seg.wikiId, seg.wikiLabel ?? seg.wikiId, 'w'));
        continue;
      }
      if (!TERM_RE) {
        out.push(seg.text);
        continue;
      }
      TERM_RE.lastIndex = 0;
      let last = 0;
      let m: RegExpExecArray | null;
      while ((m = TERM_RE.exec(seg.text)) !== null) {
        if (m.index > last) out.push(seg.text.slice(last, m.index));
        const id = ALIAS_MAP.get(m[0].toLowerCase());
        if (id) out.push(link(id, m[0], 't'));
        else out.push(m[0]);
        last = m.index + m[0].length;
      }
      if (last < seg.text.length) out.push(seg.text.slice(last));
    }
    return out;
  }, [text, onTerm, allowWikiLinks, showPreview, hidePreview, t, preview, previewId]);

  return (
    <>
      <span className={className}>{nodes}</span>
      {preview && !allowWikiLinks && (
        <TermPreview id={previewId} entryId={preview.entryId} anchor={preview.anchor} />
      )}
    </>
  );
}
