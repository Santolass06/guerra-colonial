import { useRef, useState } from 'react';
import { Modal } from './Modal';
import { useI18n, type I18nKey, type Lang } from '../i18n';
import {
  clearQuarantine,
  deleteGuided,
  deleteSlot,
  exportGuided,
  exportQuarantine,
  exportSlot,
  getGuidedSummary,
  importGuided,
  importSlot,
  listSlots,
  loadGuided,
  loadSlot,
  quarantineList,
  type CampaignSlotId,
  type GuidedSummary,
  type ImportFailureReason,
  type QuarantineEntry,
  type SlotSummary,
} from '../sim/persist';
import { TURN_INFO } from '../content/era1961/briefings';
import { turnInfoInLang } from './turnLabels';
import type { GameState, Phase } from '../sim/types';

interface SavesModalProps {
  activeSlot: CampaignSlotId;
  onClose: () => void;
  onLoadCampaign: (slot: CampaignSlotId, state: GameState) => void;
  onNewCampaign: (slot: CampaignSlotId) => void;
  onCampaignDeleted: (slot: CampaignSlotId) => void;
  onCampaignImported: (slot: CampaignSlotId, state: GameState) => void;
  onLoadGuided: (state: GameState) => void;
  onGuidedChanged: (state: GameState | null) => void;
}

type Translate = (key: I18nKey) => string;

type ConfirmState =
  | { kind: 'new'; slot: CampaignSlotId }
  | { kind: 'delete'; slot: CampaignSlotId }
  | { kind: 'deleteGuided' }
  | { kind: 'clearQuarantine' };

type Feedback = { kind: 'ok' | 'error'; key: I18nKey };

function slotNumber(slot: CampaignSlotId): number {
  return slot === 'slot1' ? 1 : slot === 'slot2' ? 2 : 3;
}

function formatDate(iso: string | undefined, lang: Lang, fallback: string): string {
  if (!iso) return fallback;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'pt-PT', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return iso;
  }
}

function phaseLabelKey(phase: Phase): I18nKey {
  switch (phase) {
    case 'scene':
      return 'sv.phase.scene';
    case 'briefing':
      return 'sv.phase.briefing';
    case 'warroom':
      return 'sv.phase.warroom';
    case 'report':
      return 'sv.phase.report';
    case 'theatre':
      return 'sv.phase.theatre';
    case 'epilogue':
      return 'sv.phase.epilogue';
    default:
      return 'sv.phase.prologue';
  }
}

function quarantineReasonLabel(reason: string, t: Translate): string {
  switch (reason) {
    case 'corrupt':
      return t('sv.reason.corrupt');
    case 'overwrite-corrupt':
      return t('sv.reason.overwriteCorrupt');
    case 'overwrite-future':
      return t('sv.reason.overwriteFuture');
    case 'deleted':
      return t('sv.reason.deleted');
    case 'corrupt-backup':
      return t('sv.reason.corruptBackup');
    default:
      return reason;
  }
}

function downloadJson(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function GameSummary({ summary, emptyKey }: { summary: SlotSummary | GuidedSummary; emptyKey?: I18nKey }) {
  const { t, lang } = useI18n();
  if (summary.status === 'empty') {
    return <p className="save-slot-summary save-slot-empty">{t(emptyKey ?? 'sv.empty')}</p>;
  }
  if (summary.status === 'corrupt') {
    return <p className="save-slot-summary save-slot-bad">{t('sv.corrupt')}</p>;
  }
  if (summary.status === 'future') {
    return <p className="save-slot-summary save-slot-warn">{t('sv.future')}</p>;
  }
  const lines: string[] = [];
  if (summary.turn !== undefined) {
    if (summary.turn < 0) {
      lines.push(t('sv.phase.prologue'));
    } else {
      const info = TURN_INFO[summary.turn];
      if (info) {
        const loc = turnInfoInLang(info, lang);
        lines.push(`${loc.chapter} · ${loc.period}`);
      } else {
        lines.push(`${t('jr.turn')} ${summary.turn}`);
      }
      if (summary.phase) lines.push(t(phaseLabelKey(summary.phase)));
    }
  }
  if (summary.phase === 'epilogue' && summary.endingId) {
    const title =
      lang === 'en'
        ? summary.endingTitleEn ?? summary.endingTitle ?? summary.endingId
        : summary.endingTitle ?? summary.endingId;
    lines.push(title);
  }
  if (summary.reserves !== undefined) {
    lines.push(`${t('sv.reserves')}: ${Math.round(summary.reserves)} ${t('unit.thousandContos')}`);
  }
  return (
    <div className="save-slot-summary">
      <p className="save-slot-date">{formatDate(summary.savedAt, lang, t('sv.noDate'))}</p>
      {lines.map((line) => (
        <p key={line} className="save-slot-line">
          {line}
        </p>
      ))}
      {summary.status === 'migrated' && <p className="save-slot-line save-slot-warn">{t('sv.migrated')}</p>}
    </div>
  );
}

export function SavesModal({
  activeSlot,
  onClose,
  onLoadCampaign,
  onNewCampaign,
  onCampaignDeleted,
  onCampaignImported,
  onLoadGuided,
  onGuidedChanged,
}: SavesModalProps) {
  const { t, lang } = useI18n();
  const [slots, setSlots] = useState<SlotSummary[]>(() => listSlots());
  const [guided, setGuided] = useState<GuidedSummary>(() => getGuidedSummary());
  const [quarantine, setQuarantine] = useState<QuarantineEntry[]>(() => quarantineList());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const importRefs = useRef<Partial<Record<CampaignSlotId, HTMLInputElement | null>>>({});
  const guidedImportRef = useRef<HTMLInputElement | null>(null);

  const refresh = () => {
    setSlots(listSlots());
    setGuided(getGuidedSummary());
    setQuarantine(quarantineList());
  };

  const reportOk = (key: I18nKey) => setFeedback({ kind: 'ok', key });
  const reportError = (key: I18nKey) => setFeedback({ kind: 'error', key });

  const importErrorKey = (reason: ImportFailureReason | undefined): I18nKey => {
    switch (reason) {
      case 'empty':
        return 'sv.importError.empty';
      case 'future':
        return 'sv.importError.future';
      case 'storage':
        return 'sv.importError.storage';
      case 'wrong-mode':
        return 'sv.importError.wrongMode';
      default:
        return 'sv.importError.corrupt';
    }
  };

  const handleLoadSlot = (slot: CampaignSlotId) => {
    const result = loadSlot(slot);
    if (result.state) {
      onLoadCampaign(slot, result.state);
      return;
    }
    refresh();
    reportError(result.status === 'future' ? 'sv.importError.future' : 'sv.loadError');
  };

  const requestNewInSlot = (slot: CampaignSlotId) => {
    const summary = slots.find((entry) => entry.slot === slot);
    if (summary && summary.status !== 'empty') {
      setConfirm({ kind: 'new', slot });
      return;
    }
    onNewCampaign(slot);
  };

  const handleDeleteSlot = (slot: CampaignSlotId) => {
    setConfirm({ kind: 'delete', slot });
  };

  const handleExportSlot = (slot: CampaignSlotId) => {
    const text = exportSlot(slot);
    if (text === null) {
      reportError('sv.loadError');
      return;
    }
    downloadJson(`quinto-imperio-slot-${slotNumber(slot)}.json`, text);
    reportOk('sv.exported');
  };

  const handleSlotFile = async (slot: CampaignSlotId, input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    let text: string;
    try {
      text = await file.text();
    } catch {
      reportError('sv.importError.corrupt');
      return;
    }
    const result = importSlot(slot, text);
    if (result.ok && result.state) {
      onCampaignImported(slot, result.state);
      refresh();
      reportOk('sv.imported');
    } else {
      refresh();
      reportError(importErrorKey(result.reason));
    }
  };

  const handleLoadGuided = () => {
    const result = loadGuided();
    if (result.state) {
      onLoadGuided(result.state);
      return;
    }
    refresh();
    reportError(result.status === 'future' ? 'sv.importError.future' : 'sv.loadError');
  };

  const handleExportGuided = () => {
    const text = exportGuided();
    if (text === null) {
      reportError('sv.loadError');
      return;
    }
    downloadJson('quinto-imperio-guided.json', text);
    reportOk('sv.exported');
  };

  const handleGuidedFile = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    let text: string;
    try {
      text = await file.text();
    } catch {
      reportError('sv.importError.corrupt');
      return;
    }
    const result = importGuided(text);
    if (result.ok && result.state) {
      onGuidedChanged(result.state);
      refresh();
      reportOk('sv.imported');
    } else {
      refresh();
      reportError(importErrorKey(result.reason));
    }
  };

  const handleExportQuarantine = () => {
    downloadJson('quinto-imperio-quarentena.json', exportQuarantine());
    reportOk('sv.exported');
  };

  const confirmAction = () => {
    if (!confirm) return;
    const action = confirm;
    setConfirm(null);
    if (action.kind === 'new') {
      onNewCampaign(action.slot);
      return;
    }
    if (action.kind === 'delete') {
      if (deleteSlot(action.slot)) {
        onCampaignDeleted(action.slot);
        reportOk('sv.deleted');
      } else {
        reportError('sv.importError.storage');
      }
      refresh();
      return;
    }
    if (action.kind === 'deleteGuided') {
      if (deleteGuided()) {
        onGuidedChanged(null);
        reportOk('sv.guidedDeleted');
      } else {
        reportError('sv.importError.storage');
      }
      refresh();
      return;
    }
    if (clearQuarantine()) {
      reportOk('sv.quarantineCleared');
    } else {
      reportError('sv.importError.storage');
    }
    refresh();
  };

  const confirmCopy = (() => {
    if (!confirm) return null;
    switch (confirm.kind) {
      case 'new':
        return { title: 'sv.newConfirmTitle' as const, note: 'sv.newConfirmNote' as const };
      case 'delete':
        return { title: 'sv.deleteConfirmTitle' as const, note: 'sv.deleteConfirmNote' as const };
      case 'deleteGuided':
        return { title: 'sv.guidedDeleteTitle' as const, note: 'sv.guidedDeleteNote' as const };
      case 'clearQuarantine':
        return { title: 'sv.quarantineClearTitle' as const, note: 'sv.quarantineClearNote' as const };
    }
  })();

  return (
    <>
      <Modal labelledBy="saves-title" onClose={onClose} testId="saves-modal" className="settings-modal saves-modal">
        <div className="saves-head">
          <h2 className="archive-title" id="saves-title">
            {t('sv.title')}
          </h2>
          <button type="button" className="btn-ghost-dark" onClick={onClose} data-testid="saves-close">
            {t('sv.close')}
          </button>
        </div>
        <p className="settings-note">{t('sv.subtitle')}</p>
        {feedback && (
          <p
            className={`saves-feedback ${feedback.kind === 'error' ? 'is-error' : 'is-ok'}`}
            role="status"
            aria-live="polite"
            data-testid="saves-feedback"
          >
            {t(feedback.key)}
          </p>
        )}

        <div className="setting-group-title">{t('sv.campaignTitle')}</div>
        <div className="save-slots">
          {slots.map((summary) => {
            const slot = summary.slot;
            const label = `${t('sv.slot')} ${slotNumber(slot)}`;
            const loadable =
              summary.status === 'ok' ||
              summary.status === 'migrated' ||
              (summary.status === 'corrupt' && summary.backupAvailable === true);
            const hasData = summary.status !== 'empty';
            return (
              <section
                key={slot}
                className={`save-slot ${slot === activeSlot ? 'is-active' : ''}`}
                data-testid={`slot-${slot}`}
                aria-label={label}
              >
                <div className="save-slot-head">
                  <h3 className="save-slot-title">{label}</h3>
                  {slot === activeSlot && <span className="save-slot-badge">{t('sv.active')}</span>}
                </div>
                <GameSummary summary={summary} />
                {summary.backupAvailable && summary.status === 'corrupt' && (
                  <p className="save-slot-hint">{t('sv.backupAvailable')}</p>
                )}
                <div className="save-actions">
                  <button
                    type="button"
                    className="btn-ghost-dark"
                    onClick={() => handleLoadSlot(slot)}
                    disabled={!loadable}
                    data-testid={`slot-${slot}-load`}
                  >
                    {t('sv.load')}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-dark"
                    onClick={() => requestNewInSlot(slot)}
                    data-testid={`slot-${slot}-new`}
                  >
                    {t('sv.new')}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-dark"
                    onClick={() => handleDeleteSlot(slot)}
                    disabled={!hasData}
                    data-testid={`slot-${slot}-delete`}
                  >
                    {t('sv.delete')}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-dark"
                    onClick={() => handleExportSlot(slot)}
                    disabled={!hasData}
                    data-testid={`slot-${slot}-export`}
                  >
                    {t('sv.export')}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-dark"
                    onClick={() => importRefs.current[slot]?.click()}
                    data-testid={`slot-${slot}-import`}
                  >
                    {t('sv.import')}
                  </button>
                  <input
                    ref={(element) => {
                      importRefs.current[slot] = element;
                    }}
                    type="file"
                    accept=".json,application/json"
                    className="save-file-input"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-testid={`slot-${slot}-file`}
                    onChange={(event) => {
                      void handleSlotFile(slot, event.currentTarget);
                    }}
                  />
                </div>
              </section>
            );
          })}
        </div>

        <div className="setting-group-title">{t('sv.guidedTitle')}</div>
        <section className="save-slot save-slot-guided" data-testid="slot-guided" aria-label={t('sv.guidedTitle')}>
          <GameSummary summary={guided} emptyKey="sv.guidedEmpty" />
          <div className="save-actions">
            <button
              type="button"
              className="btn-ghost-dark"
              onClick={handleLoadGuided}
              disabled={guided.status !== 'ok' && guided.status !== 'migrated'}
              data-testid="guided-load"
            >
              {t('sv.load')}
            </button>
            <button
              type="button"
              className="btn-ghost-dark"
              onClick={handleExportGuided}
              disabled={guided.status === 'empty'}
              data-testid="guided-export"
            >
              {t('sv.export')}
            </button>
            <button
              type="button"
              className="btn-ghost-dark"
              onClick={() => guidedImportRef.current?.click()}
              data-testid="guided-import"
            >
              {t('sv.import')}
            </button>
            <button
              type="button"
              className="btn-ghost-dark"
              onClick={() => setConfirm({ kind: 'deleteGuided' })}
              disabled={guided.status === 'empty'}
              data-testid="guided-delete"
            >
              {t('sv.delete')}
            </button>
            <input
              ref={guidedImportRef}
              type="file"
              accept=".json,application/json"
              className="save-file-input"
              tabIndex={-1}
              aria-hidden="true"
              data-testid="guided-file"
              onChange={(event) => {
                void handleGuidedFile(event.currentTarget);
              }}
            />
          </div>
        </section>

        {quarantine.length > 0 && (
          <section className="saves-quarantine" data-testid="saves-quarantine">
            <div className="setting-group-title">
              {t('sv.quarantineTitle')} ({quarantine.length})
            </div>
            <p className="settings-note">
              {t('sv.quarantineCount')}: {quarantine.length}
            </p>
            <ul className="quarantine-list">
              {quarantine.map((entry, index) => (
                <li key={`${entry.key}-${index}`}>
                  <span className="quarantine-key">{entry.key}</span>{' '}
                  <span className="quarantine-meta">
                    {quarantineReasonLabel(entry.reason, t)} · {formatDate(entry.savedAt, lang, t('sv.noDate'))}
                  </span>
                </li>
              ))}
            </ul>
            <div className="save-actions">
              <button
                type="button"
                className="btn-ghost-dark"
                onClick={handleExportQuarantine}
                data-testid="quarantine-export"
              >
                {t('sv.quarantineExport')}
              </button>
              <button
                type="button"
                className="btn-ghost-dark"
                onClick={() => setConfirm({ kind: 'clearQuarantine' })}
                data-testid="quarantine-clear"
              >
                {t('sv.quarantineClear')}
              </button>
            </div>
          </section>
        )}

        <div className="settings-actions saves-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            {t('sv.close')}
          </button>
        </div>
      </Modal>

      {confirm && confirmCopy && (
        <Modal labelledBy="saves-confirm-title" onClose={() => setConfirm(null)} testId="saves-confirm-modal">
          <h2 className="archive-title" id="saves-confirm-title">
            {t(confirmCopy.title)}
          </h2>
          <p className="settings-note">{t(confirmCopy.note)}</p>
          <div className="confirm-actions">
            <button
              type="button"
              className="btn-ghost-dark"
              onClick={() => setConfirm(null)}
              data-testid="saves-confirm-cancel"
            >
              {t('sv.cancel')}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={confirmAction}
              data-testid="saves-confirm-ok"
            >
              {t('sv.confirm')}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
