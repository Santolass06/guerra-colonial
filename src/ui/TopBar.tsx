import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { METER_KEYS, type GameState, type MeterKey } from '../sim/types';
import { TURN_INFO } from '../content/era1961/briefings';
import { PREC_START_TURN } from '../sim/engine';
import { useI18n, type I18nKey } from '../i18n';
import { chapterInLang, periodInLang } from './turnLabels';
import { JOURNAL_PANEL_ID } from './journalData';
import { treasuryRevealed } from './treasury';

interface TopBarProps {
  state: GameState;
  journalOpen: boolean;
  onToggleJournal: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onSave: () => void;
  onMenu: () => void;
}

function meterTone(v: number): string {
  if (v < 30) return 'is-low';
  if (v > 70) return 'is-high';
  return 'is-mid';
}

export function TopBar({
  state,
  journalOpen,
  onToggleJournal,
  onOpenArchive,
  onOpenSettings,
  onOpenHelp,
  onSave,
  onMenu,
}: TopBarProps) {
  const { lang, t } = useI18n();
  const isPrologue = state.turn < 0;
  const info = TURN_INFO[Math.min(Math.max(state.turn, 0), TURN_INFO.length - 1)];
  const chapter = isPrologue
    ? lang === 'en'
      ? 'Prologue · January 1961'
      : 'Prólogo · janeiro de 1961'
    : chapterInLang(info.chapter, lang);
  const period = isPrologue ? (lang === 'en' ? 'Lisbon' : 'Lisboa') : periodInLang(info.period, lang);
  const barRef = useRef<HTMLElement>(null);
  const [treasuryOpen, setTreasuryOpen] = useState(false);
  const revealTreasury = treasuryRevealed(state);

  useEffect(() => {
    setTreasuryOpen(revealTreasury);
  }, [revealTreasury]);

  // Keep scroll padding in sync with the real sticky header height; unpin it when it gets too tall
  // (mobile already makes it static via CSS; high text scale would otherwise cover focused controls).
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const apply = () => {
      const height = bar.getBoundingClientRect().height;
      const narrow = window.matchMedia('(max-width: 1060px)').matches;
      const unpinned = narrow || height > Math.min(240, window.innerHeight * 0.3);
      document.documentElement.classList.toggle('topbar-unpinned', unpinned);
      document.documentElement.style.setProperty('--topbar-height', unpinned ? '0px' : `${height}px`);
    };
    apply();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(apply) : null;
    observer?.observe(bar);
    window.addEventListener('resize', apply);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', apply);
      document.documentElement.classList.remove('topbar-unpinned');
      document.documentElement.style.removeProperty('--topbar-height');
    };
  }, []);

  return (
    <header className="topbar" role="banner" ref={barRef}>
      <div className="topbar-office">
        <span className="seal" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="36" height="36">
            <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="20" cy="20" r="14.5" fill="none" stroke="currentColor" strokeWidth="0.7" />
            <path d="M20 7.5 L23.6 16.4 L33 16.8 L25.7 22.6 L28.2 31.6 L20 26.8 L11.8 31.6 L14.3 22.6 L7 16.8 L16.4 16.4 Z" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </span>
        <div>
          <div className="topbar-kicker">{t('tb.kicker')}</div>
          <div className="topbar-chapter">{chapter}</div>
          <div className="topbar-period">{period} · {state.turn >= PREC_START_TURN ? t('tb.prec') : t('tb.chief')}</div>
        </div>
      </div>

      {!isPrologue && (
        <div className="topbar-meters" role="group" aria-label={t('tb.meters')}>
          {state.turn < PREC_START_TURN && (
            <details
              className={`chip chip-treasury ${treasuryOpen ? 'is-open' : 'is-collapsed'}`}
              open={treasuryOpen}
              onToggle={(event) => setTreasuryOpen(event.currentTarget.open)}
              title={t('tb.treasuryTitle')}
              data-testid="treasury-chip"
            >
              <summary className="treasury-summary" aria-label={t('tb.treasuryTitle')}>
                <span className="chip-label">{t('m.treasury')}</span>
                <span className="treasury-toggle-icon" aria-hidden="true">{treasuryOpen ? '−' : '+'}</span>
              </summary>
              {treasuryOpen && (
                <div className="treasury-detail">
                  {revealTreasury ? (
                    <>
                      <span className="chip-value" data-testid="treasury-value">
                        {Math.round(state.reservas).toLocaleString('pt-PT')}
                      </span>
                      <span className="chip-sub">{t('unit.thousandContos')}</span>
                    </>
                  ) : (
                    <span className="chip-sub">{t('wr.resAfter')}</span>
                  )}
                </div>
              )}
            </details>
          )}
          {METER_KEYS.map((k: MeterKey) => (
            <div
              key={k}
              className={`chip chip-meter ${meterTone(state.meters[k])}`}
              role="group"
              aria-label={`${t(`m.${k}` as I18nKey)}: ${Math.round(state.meters[k])} / 100`}
              title={`${t(`m.${k}` as I18nKey)}: ${Math.round(state.meters[k])}/100`}
            >
              <span className="chip-label" aria-hidden="true">{t(`m.${k}` as I18nKey)}</span>
              <span className="chip-value" aria-hidden="true">{Math.round(state.meters[k])}</span>
              <span className="chip-bar" aria-hidden="true"><i style={{ width: `${state.meters[k]}%` }} /></span>
            </div>
          ))}
        </div>
      )}

      <div className="topbar-actions">
        {state.guided && (
          <span className="guided-pill" data-testid="guided-pill">
            {t('tb.guided')}
          </span>
        )}
        <button
          type="button"
          className="btn-ghost journal-toggle"
          onClick={onToggleJournal}
          aria-expanded={journalOpen}
          aria-controls={JOURNAL_PANEL_ID}
          aria-label={t('tb.journalAria')}
          title={t('tb.journalAria')}
          data-testid="journal-toggle"
        >
          {t('tb.journal')}
        </button>
        <button type="button" className="btn-ghost" onClick={onSave} title={lang === 'en' ? 'Save progress' : 'Guardar progresso'}>
          {t('tb.save')}
        </button>
        <button type="button" className="btn-ghost" onClick={onMenu} title={lang === 'en' ? 'Back to main menu' : 'Voltar ao menu principal'}>
          {t('tb.menu')}
        </button>
        <button type="button" className="btn-ghost" onClick={onOpenArchive}>
          {t('tb.archive')}
        </button>
        <button type="button" className="btn-ghost" onClick={onOpenHelp} title={lang === 'en' ? 'How to read the indicators' : 'Como ler os indicadores'} aria-label={t('tb.help')}>
          {t('tb.helpBtn')}
        </button>
        <button type="button" className="btn-ghost" onClick={onOpenSettings} aria-label={t('tb.settings')}>
          {t('tb.settings')}
        </button>
      </div>
    </header>
  );
}
