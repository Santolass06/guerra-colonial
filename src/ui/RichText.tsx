import { useMemo, type ReactNode } from 'react';
import { CODEX, type CodexEntry } from '../content/era1961/codex';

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
  const nodes = useMemo<ReactNode[]>(() => {
    const out: ReactNode[] = [];
    let key = 0;
    const wikiRe = allowWikiLinks ? /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g : null;
    const link = (id: string, label: string, kind: string) => {
      const entry = CODEX.find((c) => c.id === id);
      const exists = Boolean(entry);
      if (!exists) return label;
      if (!onTerm) return label;
      return (
        <button
          key={`${kind}-${key++}`}
          type="button"
          className="term-link"
          onClick={() => onTerm(id)}
          title={`Abrir no Arquivo: ${entry?.name}`}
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
  }, [text, onTerm, allowWikiLinks]);

  return <span className={className}>{nodes}</span>;
}
