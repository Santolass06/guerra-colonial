import { CODEX } from '../content/era1961/codex';
import { codexInLang } from '../content/era1961/enCodex';
import { CODEX_PORTRAITS } from '../content/era1961/portraits';
import { useI18n } from '../i18n';
import { Portrait } from './Portrait';

interface CharacterIntroProps {
  entryId: string;
  onOpenTerm: (entryId: string) => void;
}

export function CharacterIntro({ entryId, onOpenTerm }: CharacterIntroProps) {
  const { lang, t } = useI18n();
  const raw = CODEX.find((entry) => entry.id === entryId);
  if (!raw) return null;
  const entry = codexInLang(raw, lang).entry;
  const portraitId = CODEX_PORTRAITS[raw.id];
  return (
    <aside className="character-intro" data-testid="character-intro" data-entry-id={raw.id} aria-label={entry.name}>
      {portraitId && <Portrait id={portraitId} size="md" />}
      <div className="character-intro-copy">
        <p className="character-intro-kicker">{entry.kicker}</p>
        <h2 className="character-intro-name">{entry.name}</h2>
        <p className="character-intro-text">{entry.paragraphs[0]}</p>
        <button
          type="button"
          className="btn-secondary character-intro-archive"
          onClick={() => onOpenTerm(raw.id)}
          data-testid="character-intro-archive"
          data-entry-id={raw.id}
        >
          {t('sc.characterArchive')} →
        </button>
      </div>
    </aside>
  );
}
