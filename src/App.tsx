import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { GameState, Orders } from './sim/types';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentChoice,
  currentScene,
  enterScenes,
  resolveTurn,
  startPrologue,
  PREC_START_TURN,
  nextTheatreCue,
  skipTheatreCues,
  theatreCueIdentity,
} from './sim/engine';
import {
  getActiveSlot,
  getGuidedSummary,
  loadGuided,
  loadSlot,
  readSlot,
  setActiveSlot as persistActiveSlot,
  writeGuided,
  writeSlot,
  type CampaignSlotId,
  type RecoveryTarget,
  type LoadGuidedResult,
  type LoadSlotResult,
} from './sim/persist';
import { TURN_INFO } from './content/era1961/briefings';
import { getEnding, type EndingId } from './content/era1961/endings';
import {
  audioDirector,
  cueAnchorForState,
  cueForState,
  decideMountSfx,
  DEFAULT_AUDIO_SETTINGS,
  duckForState,
  normalizeAudioSettings,
  outcomeTone,
  sfx,
  sting,
  tensionTier,
  type AudioSettings,
} from './audio';
import {
  clearOrdersDraft,
  clearOrdersDraftsForOwner,
  isDefaultOrders,
  ordersDraftKey,
  saveOrdersDraft,
  type OrdersDraftScope,
} from './ui/ordersDraft';
import { TopBar } from './ui/TopBar';
import { Journal } from './ui/Journal';
import { ViewRail } from './ui/ViewRail';
import { Archive } from './ui/Archive';
import { Credits } from './ui/Credits';
import { BriefingScreen, EpilogueScreen, PrologueIntro, StartScreen } from './ui/Screens';
import { SceneView } from './ui/SceneView';
import { WarRoom } from './ui/WarRoom';
import { PrecCouncil } from './ui/PrecCouncil';
import { GuidedCouncil } from './ui/GuidedCouncil';
import { TheatreView, theatreLiveMessageForState } from './ui/TheatreView';
import { theatreProfileFor } from './content/era1961/theatre';
import { ReportView } from './ui/ReportView';
import { Modal } from './ui/Modal';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { SavesModal } from './ui/SavesModal';
import { I18nProvider, translate, type I18nKey, type Lang } from './i18n';
import { FONT_SCALE_DEFAULT, atMaxFontScale, atMinFontScale, clampFontScale, stepFontScale } from './ui/textScale';
import { endingInLang, sceneInLang } from './content/era1961/en';
import { periodInLang, shortInLang } from './ui/turnLabels';
import { initTelemetry, track } from './devTelemetry';
import { requestsForTurn } from './content/era1961/requests';

const SETTINGS_KEY = 'guerra-colonial-settings-v1';

interface Settings {
  fontScale: number;
  reduceMotion: boolean;
  audio: AudioSettings;
  lang: Lang;
}

const DEFAULT_SETTINGS: Settings = { fontScale: 1, reduceMotion: false, audio: DEFAULT_AUDIO_SETTINGS, lang: 'pt' };

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings> & { audio?: Partial<AudioSettings> };
    const fontScale = typeof parsed.fontScale === 'number' ? clampFontScale(parsed.fontScale) : FONT_SCALE_DEFAULT;
    return {
      fontScale,
      reduceMotion: parsed.reduceMotion === true,
      audio: normalizeAudioSettings(parsed.audio),
      lang: parsed.lang === 'en' ? 'en' : 'pt',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function bootNoticeKeys(campaign: LoadSlotResult, guided: LoadGuidedResult): I18nKey[] {
  const keys: I18nKey[] = [];
  const add = (key: I18nKey) => {
    if (!keys.includes(key)) keys.push(key);
  };
  const results = [campaign, guided];
  if (results.some((r) => r.status === 'future')) add('st.notice.future');
  if (results.some((r) => r.status === 'corrupt' || r.quarantined === true)) add('st.notice.corrupt');
  if (results.some((r) => r.recoveredFromBackup === true)) add('st.notice.recovered');
  if (results.some((r) => r.status === 'migrated')) add('st.notice.migrated');
  return keys;
}


function roundTelemetry<T extends Record<string, number>>(values: T): T {
  const out = { ...values };
  for (const key of Object.keys(out) as Array<keyof T>) {
    out[key] = Math.round((out[key] as number) * 10) / 10 as T[keyof T];
  }
  return out;
}

export default function App() {
  const [boot] = useState(() => {
    const activeSlot = getActiveSlot();
    return {
      activeSlot,
      campaign: loadSlot(activeSlot),
      guided: loadGuided(),
    };
  });
  const [state, setState] = useState<GameState>(() => createInitialState(1961));
  const [saved, setSaved] = useState<GameState | null>(boot.campaign.state ?? null);
  const [guidedSaved, setGuidedSaved] = useState<GameState | null>(boot.guided.state ?? null);
  const [saveNotice, setSaveNotice] = useState<I18nKey[]>(() => bootNoticeKeys(boot.campaign, boot.guided));
  const [activeSlot, setActiveSlotState] = useState<CampaignSlotId>(boot.activeSlot);
  const activeSlotRef = useRef<CampaignSlotId>(boot.activeSlot);
  const draftRef = useRef<{ key: string; scope: OrdersDraftScope; orders: Orders; changed: boolean } | null>(null);
  const [savesOpen, setSavesOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmNew, setConfirmNew] = useState<null | 'campaign' | 'guided'>(null);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<string | null>(null);
  const [atMenu, setAtMenu] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const audioSettingsRef = useRef(settings.audio);
  audioSettingsRef.current = settings.audio;
  const outcomeKeyRef = useRef<string | null>(null);
  const mountSfxIdentityRef = useRef<string | null>(null);
  const lastAdvanceRef = useRef(-Infinity);
  const lastTheatreAdvanceRef = useRef<string | null>(null);
  const theatreSeenRef = useRef<Set<string>>(new Set());
  const lastCouncilRef = useRef(-Infinity);
  const tr = (key: I18nKey) => translate(settings.lang, key);
  const telemetryStartRef = useRef(Date.now());
  const telemetryPrevRef = useRef<GameState | null>(null);
  const telemetrySceneStartRef = useRef<{ id: string; t: number } | null>(null);
  const telemetryPhaseStartRef = useRef<{ turn: number; phase: string; t: number }>({ turn: 0, phase: 'start', t: Date.now() });
  const telemetrySettingsRef = useRef<Settings | null>(null);
  const telemetryInitRef = useRef(false);
  activeSlotRef.current = activeSlot;

  const persist = useCallback((next: GameState) => {
    if (next.phase === 'start') return;
    if (next.guided) {
      if (writeGuided(next)) setGuidedSaved(next);
    } else if (writeSlot(activeSlotRef.current, next)) {
      setSaved(next);
    }
  }, []);

  const update = useCallback(
    (next: GameState) => {
      setState(next);
      persist(next);
    },
    [persist],
  );

  const draftPhase: 'warroom' | 'prec' = state.turn >= PREC_START_TURN ? 'prec' : 'warroom';
  const draftScope = useMemo<OrdersDraftScope | null>(
    () => (state.phase === 'warroom' && !state.guided ? { owner: activeSlot, turn: state.turn, phase: draftPhase } : null),
    [state.phase, state.guided, state.turn, activeSlot, draftPhase],
  );

  const handleOrdersChange = useCallback(
    (orders: Orders) => {
      if (!draftScope) return;
      const changed = !isDefaultOrders(orders, state);
      draftRef.current = { key: ordersDraftKey(draftScope), scope: draftScope, orders, changed };
      if (changed) saveOrdersDraft(undefined, draftScope, orders);
      else clearOrdersDraft(undefined, draftScope);
    },
    [draftScope, state],
  );

  useEffect(() => {
    if (!draftScope) draftRef.current = null;
  }, [draftScope]);

  const updateAudio = useCallback((patch: Partial<AudioSettings>) => {
    const nextAudio = { ...audioSettingsRef.current, ...patch };
    audioSettingsRef.current = nextAudio;
    // Apply in the gesture as well as in the effect: unlock may happen immediately after this.
    audioDirector.setSettings(nextAudio);
    setSettings((s) => ({ ...s, audio: { ...s.audio, ...patch } }));
  }, []);

  const toggleMute = useCallback(() => {
    const nextMute = !audioSettingsRef.current.mute;
    updateAudio({ mute: nextMute });
    if (!nextMute) {
      // This call stays inside the original key/click gesture for autoplay policy.
      audioDirector.unlock();
      sfx('modal');
    }
  }, [updateAudio]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(settings.fontScale));
    document.documentElement.lang = settings.lang === 'en' ? 'en' : 'pt-PT';
    document.body.dataset.textScale = settings.fontScale >= 1.25 ? 'large' : 'normal';
    document.body.classList.toggle('reduce-motion', settings.reduceMotion);
    audioDirector.setSettings(settings.audio);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  useEffect(() => {
    const unlock = () => audioDirector.unlock();
    const options: AddEventListenerOptions = { capture: true, once: true };
    window.addEventListener('pointerdown', unlock, options);
    window.addEventListener('keydown', unlock, options);
    window.addEventListener('touchend', unlock, options);
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
      window.removeEventListener('touchend', unlock, { capture: true });
    };
  }, []);

  useEffect(() => {
    const detachVisibility = audioDirector.attachVisibility(document);
    const detachDiagnostics = audioDirector.attachDiagnostics(window);
    return () => {
      detachDiagnostics();
      detachVisibility();
    };
  }, []);

  useEffect(() => {
    if (telemetryInitRef.current) return;
    telemetryInitRef.current = true;
    initTelemetry({
      app: 'quinto-imperio',
      lang: settings.lang,
      fontScale: settings.fontScale,
      reduceMotion: settings.reduceMotion,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      devicePixelRatio: window.devicePixelRatio,
      userAgent: navigator.userAgent,
      campaignSave: Boolean(boot.campaign.state),
      guidedSave: Boolean(boot.guided.state),
      corruptSaveNotice: boot.campaign.status === 'corrupt' || boot.guided.status === 'corrupt',
    });
  }, [boot, settings]);

  useEffect(() => {
    const prev = telemetrySettingsRef.current;
    telemetrySettingsRef.current = settings;
    if (!prev) return;
    if (
      prev.lang !== settings.lang ||
      prev.fontScale !== settings.fontScale ||
      prev.reduceMotion !== settings.reduceMotion ||
      prev.audio.master !== settings.audio.master ||
      prev.audio.mute !== settings.audio.mute ||
      prev.audio.music !== settings.audio.music ||
      prev.audio.sfx !== settings.audio.sfx ||
      prev.audio.reduced !== settings.audio.reduced
    ) {
      track('settings_changed', {
        lang: settings.lang,
        fontScale: settings.fontScale,
        reduceMotion: settings.reduceMotion,
        audio: settings.audio,
      });
    }
  }, [settings]);

  useEffect(() => {
    const prev = telemetryPrevRef.current;
    telemetryPrevRef.current = state;
    const now = Date.now();
    const phaseStartedAt = telemetryPhaseStartRef.current;
    const guided = Boolean(state.guided);
    if (!prev) {
      if (state.phase !== 'start') {
        track('state_resumed', {
          phase: state.phase,
          turn: state.turn,
          guided,
          endingId: state.endingId,
          reports: state.reports.length,
        });
      }
      return;
    }
    if (prev.phase !== state.phase || prev.turn !== state.turn) {
      track('phase_change', {
        from: prev.phase,
        to: state.phase,
        fromTurn: prev.turn,
        turn: state.turn,
        guided,
        reserves: Math.round(state.reservas),
        meters: roundTelemetry(state.meters),
      });
      if (prev.phase !== state.phase) {
        telemetryPhaseStartRef.current = { turn: state.turn, phase: state.phase, t: now };
      }
    }
    const prevScene = prev.phase === 'scene' ? currentScene(prev) : null;
    const sceneNow = state.phase === 'scene' ? currentScene(state) : null;
    if (sceneNow && (!prevScene || prevScene.id !== sceneNow.id || prev.sceneIndex !== state.sceneIndex || prev.turn !== state.turn)) {
      telemetrySceneStartRef.current = { id: sceneNow.id, t: now };
      track('scene_enter', {
        sceneId: sceneNow.id,
        title: sceneNow.title,
        turn: state.turn,
        sceneIndex: state.sceneIndex,
        queueLength: state.sceneQueue.length,
        guided,
      });
    }
    if (state.phase === 'scene' && state.chosenChoiceId && prev.chosenChoiceId !== state.chosenChoiceId) {
      const sc = currentScene(state);
      const choice = sc?.choices.find((c) => c.id === state.chosenChoiceId);
      const dwellMs =
        sc && telemetrySceneStartRef.current?.id === sc.id ? now - telemetrySceneStartRef.current.t : undefined;
      track('choice_made', {
        sceneId: sc?.id,
        title: sc?.title,
        turn: state.turn,
        choiceId: state.chosenChoiceId,
        label: choice?.label,
        outcome: choice?.outcome,
        guided,
        dwellMs,
      });
    }
    if (state.phase === 'theatre') {
      const cue = state.theatreQueue[0];
      const prevCue = prev.phase === 'theatre' ? prev.theatreQueue[0] : undefined;
      if (
        cue &&
        (!prevCue ||
          prevCue.opId !== cue.opId ||
          prevCue.sceneId !== cue.sceneId ||
          prevCue.phaseIndex !== cue.phaseIndex)
      ) {
        const prog = state.operationProgress[cue.opId];
        const profile = theatreProfileFor(cue.opId);
        track('theatre_cue', {
          opId: cue.opId,
          opName: profile?.name,
          sceneId: cue.sceneId,
          phaseIndex: cue.phaseIndex,
          phases: profile?.phases.length,
          grade: prog?.grade,
          exposed: prog?.exposed,
          alternateHistory: prog?.alternateHistory,
          guided,
        });
      }
    }
    if (state.reports.length > prev.reports.length) {
      const rep = state.reports[state.reports.length - 1];
      const orders = state.lastOrders;
      const requests = orders
        ? requestsForTurn(rep.turn).map((r) => {
            const opt = r.options.find((o) => o.id === orders.answers[r.id]);
            return {
              id: r.id,
              title: r.title,
              answer: orders.answers[r.id],
              label: opt?.label,
              cost: opt?.cost,
            };
          })
        : [];
      const turnDurationMs = phaseStartedAt.turn === rep.turn ? now - phaseStartedAt.t : undefined;
      track('turn_resolved', {
        turn: rep.turn,
        reportTitle: rep.title,
        guided,
        turnDurationMs,
        orders: orders
          ? {
              contingente: orders.contingente,
              ramos: orders.ramos,
              doutrina: orders.doutrina,
              operacoes: orders.operacoes,
              requests,
            }
          : null,
        reserves: Math.round(state.reservas),
        meters: roundTelemetry(state.meters),
        sentiments: roundTelemetry(state.sentiments),
        theatres: state.theatres,
        narrative: rep.narrative,
        warnings: rep.warnings,
        press: rep.press,
        endingId: state.endingId,
      });
    }
    if (
      state.phase === 'epilogue' &&
      state.endingId &&
      (prev.phase !== 'epilogue' || prev.endingId !== state.endingId)
    ) {
      const ending = getEnding(state.endingId as EndingId, state);
      track('ending_reached', {
        endingId: state.endingId,
        title: ending.title,
        turn: state.turn,
        guided,
        successor: state.flags.sucessor1968 ?? null,
        elapsedMs: now - telemetryStartRef.current,
        reserves: Math.round(state.reservas),
        meters: roundTelemetry(state.meters),
        sentiments: roundTelemetry(state.sentiments),
        theatres: state.theatres,
      });
    }
  }, [state]);

  useEffect(() => {
    if (archiveOpen) track('archive_open', { entryId: archiveTarget });
  }, [archiveOpen, archiveTarget]);

  useEffect(() => {
    if (settingsOpen) track('settings_open');
  }, [settingsOpen]);

  useEffect(() => {
    if (helpOpen) track('help_open');
  }, [helpOpen]);

  useEffect(() => {
    if (creditsOpen) track('credits_open');
  }, [creditsOpen]);

  useEffect(() => {
    if (confirmNew !== null) track('confirm_new_open', { kind: confirmNew });
  }, [confirmNew]);

  useEffect(() => {
    if (atMenu) track('menu_open');
  }, [atMenu]);

  const activeTheatreCue = state.phase === 'theatre' ? state.theatreQueue[0] : undefined;
  const theatreOperationKey = activeTheatreCue
    ? `${state.turn}:${activeTheatreCue.opId}:${state.operationProgress[activeTheatreCue.opId]?.startedTurn ?? 'unknown'}`
    : '';
  const currentTheatreCueIdentity = theatreCueIdentity(state);
  const [theatreSummaryState, setTheatreSummaryState] = useState({ cueIdentity: '', summaryDefault: false });

  useLayoutEffect(() => {
    if (state.phase !== 'theatre' || !currentTheatreCueIdentity) {
      theatreSeenRef.current.clear();
      setTheatreSummaryState({ cueIdentity: '', summaryDefault: false });
      return;
    }
    const summaryDefault = theatreSeenRef.current.has(theatreOperationKey);
    theatreSeenRef.current.add(theatreOperationKey);
    setTheatreSummaryState({ cueIdentity: currentTheatreCueIdentity, summaryDefault });
  }, [state.phase, currentTheatreCueIdentity, theatreOperationKey]);

  const theatreSummaryDefault =
    theatreSummaryState.cueIdentity === currentTheatreCueIdentity && theatreSummaryState.summaryDefault;

  const overlayOpen = savesOpen || archiveOpen || settingsOpen || confirmNew !== null || confirmLeaveOpen || helpOpen || creditsOpen;

  // Music director: one cue per phase, tension layer from state, duck under scenes and overlays.
  useEffect(() => {
    audioDirector.setCue(
      cueForState(state),
      tensionTier(state),
      duckForState(state, overlayOpen),
      cueAnchorForState(state),
    );
  }, [state, overlayOpen]);

  useEffect(() => {
    const decision = decideMountSfx(mountSfxIdentityRef.current, atMenu, state);
    mountSfxIdentityRef.current = decision.identity;
    for (const id of decision.fire) sfx(id);
  }, [state, atMenu]);

  useEffect(() => {
    const choice = currentChoice(state);
    if (!choice || !state.chosenChoiceId) {
      outcomeKeyRef.current = null;
      return;
    }
    const key = `${state.turn}:${state.sceneIndex}:${state.chosenChoiceId}`;
    if (outcomeKeyRef.current === key) return;
    outcomeKeyRef.current = key;
    sting(outcomeTone(choice.effects, tensionTier(state)));
  }, [state]);

  // Screen-reader live message + document title for every phase/scene.
  const liveMessage = useMemo(() => {
    const en = settings.lang === 'en';
    switch (state.phase) {
      case 'start':
        return en
          ? 'Title screen: Quinto Império — A Semi-Fictional History of Portugal.'
          : 'Ecrã de título: Quinto Império — História de Semi-Ficção Portuguesa.';
      case 'prologue':
        return en ? 'Prologue. Opening letter from the office.' : 'Prólogo. Carta de abertura do gabinete.';
      case 'scene': {
        const sc = currentScene(state);
        if (!sc) return en ? 'Scene in progress.' : 'Cena em curso.';
        const loc = en ? sceneInLang(sc, 'en').scene : sc;
        return en ? `Scene: ${loc.title}. ${loc.dateLabel}.` : `Cena: ${loc.title}. ${loc.dateLabel}.`;
      }
      case 'briefing':
        return `${en ? 'Opening of the period' : 'Abertura do trimestre'}: ${periodInLang(TURN_INFO[Math.max(0, state.turn)].period, settings.lang)}.`;
      case 'warroom': {
        const period = shortInLang(TURN_INFO[Math.max(0, state.turn)].short, settings.lang);
        if (state.guided) {
          return en
            ? `Guided council: History follows its course in ${period}.`
            : `Conselho guiado: a História segue o seu curso em ${period}.`;
        }
        return en ? `Council table: decisions for ${period}.` : `Mesa do Conselho: decisões do trimestre ${period}.`;
      }
      case 'report':
        return `${en ? 'Situation report' : 'Relatório de situação'}: ${periodInLang(TURN_INFO[Math.max(0, state.turn)].period, settings.lang)}.`;
      case 'theatre':
        return theatreLiveMessageForState(state, settings.lang);
      case 'epilogue': {
        const rawEnding = getEnding((state.endingId ?? 'abril') as EndingId, state);
        const e = en ? endingInLang(rawEnding, rawEnding.id as EndingId, 'en').ending : rawEnding;
        return `${en ? 'Epilogue' : 'Epílogo'}: ${e.title}.`;
      }
    }
  }, [state, settings.lang]);

  useEffect(() => {
    document.title = `Quinto Império — ${liveMessage}`;
  }, [liveMessage]);

  // Move scroll and keyboard focus to the new main heading on every major transition.
  // Overlay open/close is deliberately excluded so Modal can restore focus to its trigger.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const h = document.querySelector<HTMLElement>('main h1');
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body && active.closest('main') && active !== h) return;
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }, [state.phase, state.turn, state.sceneIndex, atMenu]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleMute]);

  const closeStartOverlays = useCallback(() => {
    setAtMenu(false);
    setArchiveOpen(false);
    setJournalOpen(false);
    setSettingsOpen(false);
    setSavesOpen(false);
    setConfirmNew(null);
    setConfirmLeaveOpen(false);
    setHelpOpen(false);
    setCreditsOpen(false);
  }, []);

  const setActiveSlot = useCallback((slot: CampaignSlotId) => {
    activeSlotRef.current = slot;
    setActiveSlotState(slot);
    persistActiveSlot(slot);
  }, []);

  const doNewGame = useCallback(() => {
    track('new_campaign_start');
    audioDirector.unlock();
    sfx('click');
    clearOrdersDraftsForOwner(undefined, activeSlotRef.current);
    draftRef.current = null;
    const fresh = startPrologue(createInitialState(1961));
    setSaved(null);
    closeStartOverlays();
    setSaveNotice([]);
    setState(fresh);
    persist(fresh);
  }, [persist, closeStartOverlays]);

  const doNewGuided = useCallback(() => {
    track('new_guided_start');
    audioDirector.unlock();
    sfx('click');
    clearOrdersDraftsForOwner(undefined, 'guided');
    draftRef.current = null;
    const fresh: GameState = { ...startPrologue(createInitialState(1961)), guided: true };
    setGuidedSaved(null);
    closeStartOverlays();
    setSaveNotice([]);
    setState(fresh);
    persist(fresh);
  }, [persist, closeStartOverlays]);

  const startGuided = useCallback(() => {
    track(guidedSaved ? 'continue_guided' : 'new_guided_start');
    audioDirector.unlock();
    sfx('click');
    if (guidedSaved) {
      closeStartOverlays();
      setSaveNotice([]);
      setState(guidedSaved);
      return;
    }
    if (getGuidedSummary().status !== 'empty') {
      sfx('modal');
      setConfirmNew('guided');
      return;
    }
    doNewGuided();
  }, [guidedSaved, doNewGuided, closeStartOverlays]);

  const requestNewGame = useCallback(() => {
    audioDirector.unlock();
    const occupied =
      saved !== null ||
      readSlot(activeSlotRef.current).status !== 'empty' ||
      (state.phase !== 'start' && !state.guided);
    if (occupied) {
      sfx('modal');
      setConfirmNew('campaign');
    } else {
      doNewGame();
    }
  }, [saved, state.phase, state.guided, doNewGame]);

  const continueGame = useCallback(() => {
    track('continue_campaign');
    audioDirector.unlock();
    sfx('click');
    setAtMenu(false);
    const active = loadSlot(activeSlotRef.current);
    if (active.state) {
      setSaved(active.state);
      setSavesOpen(false);
      setSaveNotice([]);
      setState(active.state);
    }
  }, []);

  const openSaves = useCallback(() => {
    audioDirector.unlock();
    sfx('modal');
    setSavesOpen(true);
  }, []);

  const loadCampaignFromSaves = useCallback(
    (slot: CampaignSlotId, next: GameState) => {
      track('continue_campaign');
      audioDirector.unlock();
      sfx('click');
      setActiveSlot(slot);
      setSaved(next);
      closeStartOverlays();
      setSaveNotice([]);
      setState(next);
    },
    [closeStartOverlays, setActiveSlot],
  );

  const newCampaignInSlot = useCallback(
    (slot: CampaignSlotId) => {
      track('new_campaign_start');
      audioDirector.unlock();
      sfx('click');
      setActiveSlot(slot);
      clearOrdersDraftsForOwner(undefined, slot);
      draftRef.current = null;
      const fresh = startPrologue(createInitialState(1961));
      setSaved(null);
      closeStartOverlays();
      setSaveNotice([]);
      setState(fresh);
      if (writeSlot(slot, fresh)) setSaved(fresh);
    },
    [closeStartOverlays, setActiveSlot],
  );

  const campaignSlotDeleted = useCallback((slot: CampaignSlotId) => {
    if (slot === activeSlotRef.current) setSaved(null);
  }, []);

  const campaignSlotImported = useCallback((slot: CampaignSlotId, next: GameState) => {
    if (slot === activeSlotRef.current) setSaved(next);
  }, []);

  const loadGuidedFromSaves = useCallback(
    (next: GameState) => {
      track('continue_guided');
      audioDirector.unlock();
      sfx('click');
      setGuidedSaved(next);
      closeStartOverlays();
      setSaveNotice([]);
      setState(next);
    },
    [closeStartOverlays],
  );

  const guidedChanged = useCallback((next: GameState | null) => {
    setGuidedSaved(next);
  }, []);

  const showToast = useCallback((msg: string) => {
    setSaveToast(msg);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setSaveToast(null), 2600);
  }, []);

  const saveNow = useCallback(() => {
    track('manual_save', { turn: state.turn, phase: state.phase, guided: Boolean(state.guided) });
    audioDirector.unlock();
    sfx('paper');
    if (draftRef.current && draftScope && draftRef.current.key === ordersDraftKey(draftScope)) {
      if (draftRef.current.changed) saveOrdersDraft(undefined, draftScope, draftRef.current.orders);
      else clearOrdersDraft(undefined, draftScope);
    }
    persist(state);
    showToast(translate(settings.lang, 'tb.saved'));
  }, [persist, state, showToast, settings.lang, draftScope]);

  const performGoMenu = useCallback(() => {
    track('menu_open_click', { turn: state.turn, phase: state.phase, guided: Boolean(state.guided) });
    audioDirector.unlock();
    sfx('modal');
    persist(state);
    setArchiveOpen(false);
    setJournalOpen(false);
    setSettingsOpen(false);
    setSavesOpen(false);
    setHelpOpen(false);
    setCreditsOpen(false);
    setConfirmNew(null);
    setConfirmLeaveOpen(false);
    setAtMenu(true);
  }, [persist, state]);

  const goMenu = useCallback(() => {
    const hasDraftWork =
      Boolean(draftScope) &&
      draftRef.current !== null &&
      draftRef.current.key === ordersDraftKey(draftScope!) &&
      draftRef.current.changed;
    if (hasDraftWork && draftScope) {
      saveOrdersDraft(undefined, draftScope, draftRef.current!.orders);
      audioDirector.unlock();
      sfx('modal');
      setConfirmLeaveOpen(true);
      return;
    }
    performGoMenu();
  }, [draftScope, performGoMenu]);

  const onChoose = useCallback(
    (choiceId: string) => {
      audioDirector.unlock();
      sfx('choose');
      setState((prev) => {
        const next = chooseOption(prev, choiceId);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const onAdvanceScene = useCallback(() => {
    sfx('page');
    setState((prev) => {
      const next = advanceScene(prev);
      persist(next);
      return next;
    });
  }, [persist]);

  const onOpenCouncil = useCallback(() => {
    const now = performance.now();
    if (now - lastCouncilRef.current < 400) return;
    lastCouncilRef.current = now;
    sfx('paper');
    setState((prev) => {
      const next = enterScenes(prev, prev.turn);
      persist(next);
      return next;
    });
  }, [persist]);

  const onOpenPrologue = useCallback(() => {
    sfx('paper');
    update(enterScenes(state, -1));
  }, [state, update]);

  const onConfirmOrders = useCallback(
    (orders: Orders) => {
      sfx('resolve');
      if (draftScope) clearOrdersDraft(undefined, draftScope);
      draftRef.current = null;
      setState((prev) => {
        const res = resolveTurn(prev, orders);
        persist(res.state);
        return res.state;
      });
    },
    [persist, draftScope],
  );

  const onNextTurn = useCallback(() => {
    const now = performance.now();
    if (now - lastAdvanceRef.current < 450) return;
    lastAdvanceRef.current = now;
    sfx('page');
    setState((prev) => {
      const next = afterReport(prev);
      persist(next);
      return next;
    });
  }, [persist]);

  useEffect(() => {
    if (state.phase !== 'theatre') lastTheatreAdvanceRef.current = null;
  }, [state.phase]);

  const onNextTheatre = useCallback(() => {
    if (lastTheatreAdvanceRef.current === currentTheatreCueIdentity) return;
    lastTheatreAdvanceRef.current = currentTheatreCueIdentity;
    sfx('page');
    setState((prev) => {
      if (theatreCueIdentity(prev) !== currentTheatreCueIdentity) return prev;
      const next = nextTheatreCue(prev);
      persist(next);
      return next;
    });
  }, [persist, currentTheatreCueIdentity]);

  const onSkipAllTheatre = useCallback(() => {
    sfx('page');
    setState((prev) => {
      const next = skipTheatreCues(prev);
      persist(next);
      return next;
    });
  }, [persist]);

  const openArchive = useCallback((entryId?: string | null) => {
    audioDirector.unlock();
    sfx('modal');
    setArchiveTarget(typeof entryId === 'string' ? entryId : null);
    setArchiveOpen(true);
  }, []);

  const openSettings = useCallback(() => {
    audioDirector.unlock();
    sfx('modal');
    setSettingsOpen(true);
  }, []);

  const openHelp = useCallback(() => {
    audioDirector.unlock();
    sfx('modal');
    setHelpOpen(true);
  }, []);

  const openCredits = useCallback(() => {
    audioDirector.unlock();
    sfx('modal');
    setHelpOpen(false);
    setSettingsOpen(false);
    setCreditsOpen(true);
  }, []);

  const lastReport = useMemo(
    () => (state.reports.length > 0 ? state.reports[state.reports.length - 1] : null),
    [state.reports],
  );

  const overlays = (
    <>
      {savesOpen && (
        <SavesModal
          activeSlot={activeSlot}
          onClose={() => setSavesOpen(false)}
          onLoadCampaign={loadCampaignFromSaves}
          onNewCampaign={newCampaignInSlot}
          onCampaignDeleted={campaignSlotDeleted}
          onCampaignImported={campaignSlotImported}
          onLoadGuided={loadGuidedFromSaves}
          onGuidedChanged={guidedChanged}
        />
      )}
      {archiveOpen && <Archive onClose={() => setArchiveOpen(false)} initialEntryId={archiveTarget} />}
      {creditsOpen && <Credits onClose={() => setCreditsOpen(false)} />}
      {settingsOpen && (
        <Modal labelledBy="settings-title" onClose={() => setSettingsOpen(false)} testId="settings-modal">
          <h2 className="archive-title" id="settings-title">
            {tr('set.title')}
          </h2>
          <div className="setting-group-title">{tr('set.lang')}</div>
          <div className="setting-row">
            <span>{tr('set.lang')}</span>
            <div className="setting-controls">
              <button
                type="button"
                className={`toggle ${settings.lang === 'pt' ? 'is-on' : ''}`}
                aria-pressed={settings.lang === 'pt'}
                onClick={() => setSettings((s) => ({ ...s, lang: 'pt' }))}
                data-testid="lang-pt"
              >
                Português
              </button>
              <button
                type="button"
                className={`toggle ${settings.lang === 'en' ? 'is-on' : ''}`}
                aria-pressed={settings.lang === 'en'}
                onClick={() => setSettings((s) => ({ ...s, lang: 'en' }))}
                data-testid="lang-en"
              >
                English
              </button>
            </div>
          </div>
          <div className="setting-group-title">{tr('set.reading')}</div>
          <div className="setting-row">
            <span>{tr('set.textSize')}</span>
            <div className="setting-controls">
              <button
                type="button"
                className="btn-ghost-dark"
                onClick={() => setSettings((s) => ({ ...s, fontScale: stepFontScale(s.fontScale, -1) }))}
                aria-label={tr('set.dec')}
                title={tr('set.dec')}
                disabled={atMinFontScale(settings.fontScale)}
                data-testid="font-dec"
              >
                A−
              </button>
              <span className="setting-value" aria-live="polite" data-testid="font-scale-value">
                {Math.round(settings.fontScale * 100)}%
              </span>
              <button
                type="button"
                className="btn-ghost-dark"
                onClick={() => setSettings((s) => ({ ...s, fontScale: stepFontScale(s.fontScale, 1) }))}
                aria-label={tr('set.inc')}
                title={tr('set.inc')}
                disabled={atMaxFontScale(settings.fontScale)}
                data-testid="font-inc"
              >
                A+
              </button>
              <button
                type="button"
                className="btn-ghost-dark font-reset"
                onClick={() => setSettings((s) => ({ ...s, fontScale: FONT_SCALE_DEFAULT }))}
                aria-label={tr('set.reset')}
                title={tr('set.reset')}
                disabled={settings.fontScale === FONT_SCALE_DEFAULT}
                data-testid="font-reset"
              >
                {tr('set.resetShort')}
              </button>
            </div>
          </div>
          <div className="setting-row">
            <span>{tr('set.reduce')}</span>
            <button
              type="button"
              className={`toggle ${settings.reduceMotion ? 'is-on' : ''}`}
              role="switch"
              aria-checked={settings.reduceMotion}
              aria-label={tr('set.reduce')}
              onClick={() => setSettings((s) => ({ ...s, reduceMotion: !s.reduceMotion }))}
            >
              {settings.reduceMotion ? tr('set.on') : tr('set.off')}
            </button>
          </div>

          <div className="setting-group-title">{tr('set.sound')}</div>
          <div className="setting-row">
            <span>
              {tr('set.mute')} <small>{tr('set.muteHint')}</small>
            </span>
            <button
              type="button"
              className={`toggle ${settings.audio.mute ? 'is-on' : ''}`}
              role="switch"
              aria-checked={settings.audio.mute}
              aria-label={tr('set.mute')}
              onClick={toggleMute}
              data-testid="audio-mute"
            >
              {settings.audio.mute ? tr('set.on') : tr('set.off')}
            </button>
          </div>
          <label className="setting-row setting-slider">
            <span>{tr('set.master')}</span>
            <span className="setting-controls">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.audio.master * 100)}
                onChange={(e) => updateAudio({ master: Number(e.target.value) / 100 })}
                aria-label={tr('set.master')}
                aria-valuetext={`${Math.round(settings.audio.master * 100)}%`}
                disabled={settings.audio.mute}
                data-testid="audio-master"
              />
              <span className="setting-value">{Math.round(settings.audio.master * 100)}%</span>
            </span>
          </label>
          <label className="setting-row setting-slider">
            <span>{tr('set.music')}</span>
            <span className="setting-controls">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.audio.music * 100)}
                onChange={(e) => updateAudio({ music: Number(e.target.value) / 100 })}
                aria-label={tr('set.musicVol')}
                aria-valuetext={`${Math.round(settings.audio.music * 100)}%`}
                disabled={settings.audio.mute}
              />
              <span className="setting-value">{Math.round(settings.audio.music * 100)}%</span>
            </span>
          </label>
          <label className="setting-row setting-slider">
            <span>{tr('set.effects')}</span>
            <span className="setting-controls">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.audio.sfx * 100)}
                onChange={(e) => updateAudio({ sfx: Number(e.target.value) / 100 })}
                aria-label={tr('set.effectsVol')}
                aria-valuetext={`${Math.round(settings.audio.sfx * 100)}%`}
                disabled={settings.audio.mute}
              />
              <span className="setting-value">{Math.round(settings.audio.sfx * 100)}%</span>
            </span>
          </label>
          <div className="setting-row">
            <span>
              {tr('set.reduced')} <small>{tr('set.reducedHint')}</small>
            </span>
            <button
              type="button"
              className={`toggle ${settings.audio.reduced ? 'is-on' : ''}`}
              role="switch"
              aria-checked={settings.audio.reduced}
              aria-label={tr('set.reduced')}
              onClick={() => updateAudio({ reduced: !settings.audio.reduced })}
              data-testid="audio-reduced"
            >
              {settings.audio.reduced ? tr('set.on') : tr('set.off')}
            </button>
          </div>

          <div className="setting-group-title">{tr('set.game')}</div>
          <div className="setting-row">
            <span>{tr('set.current')}</span>
            <button
              type="button"
              className="btn-ghost-dark"
              onClick={() => {
                setSettingsOpen(false);
                if (state.guided) {
                  audioDirector.unlock();
                  sfx('modal');
                  setConfirmNew('guided');
                } else {
                  requestNewGame();
                }
              }}
            >
              {tr('set.restart')}
            </button>
          </div>
          <p className="settings-note">{tr('set.note')}</p>
          <div className="settings-actions settings-actions-split">
            <button type="button" className="btn-ghost-dark" onClick={openCredits} data-testid="settings-open-credits">
              {tr('credits.open')}
            </button>
            <button type="button" className="btn-primary" onClick={() => setSettingsOpen(false)}>
              {tr('set.close')}
            </button>
          </div>
        </Modal>
      )}
      {helpOpen && (
        <Modal labelledBy="help-title" onClose={() => setHelpOpen(false)} testId="help-modal">
          <h2 className="archive-title" id="help-title">
            {tr('help.title')}
          </h2>
          <div className="help-grid">
            <div>
              <h3>{tr('help.meters')}</h3>
              <ul>
                <li><strong>{tr('m.economia') === 'Economy' ? 'Treasury' : 'Tesouro'}</strong> — {tr('help.tesouro').split('— ')[1]}</li>
                <li><strong>{tr('m.economia')}</strong> — {tr('help.economia').split('— ')[1]}</li>
                <li><strong>{tr('m.autoridade')}</strong> — {tr('help.autoridade').split('— ')[1]}</li>
                <li><strong>{tr('m.exercito')}</strong> — {tr('help.exercito').split('— ')[1]}</li>
                <li><strong>{tr('m.opiniao')}</strong> — {tr('help.opiniao').split('— ')[1]}</li>
                <li><strong>{tr('m.internacional')}</strong> — {tr('help.internacional').split('— ')[1]}</li>
                <li><strong>{tr('m.ordem')}</strong> — {tr('help.ordem').split('— ')[1]}</li>
              </ul>
              <p className="help-note">{tr('help.climate')}</p>
            </div>
            <div>
              <h3>{tr('help.angola')}</h3>
              <ul>
                <li><strong>{tr('br.controlo')}</strong> — {tr('help.controlo').split('— ')[1]}</li>
                <li><strong>{tr('br.guerrilha')}</strong> — {tr('help.guerrilha').split('— ')[1]}</li>
                <li><strong>{tr('br.apoio')}</strong> — {tr('help.apoio').split('— ')[1]}</li>
                <li><strong>{tr('help.texts') === 'Two kinds of text' ? 'Equipment' : 'Equipamento'}</strong> — {tr('help.equipamento').split('— ')[1]}</li>
                <li><strong>{tr('br.tropas')}</strong> — {tr('help.tropas').split('— ')[1]}</li>
              </ul>
              <h3>{tr('help.texts')}</h3>
              <p className="help-note">{tr('help.textsP')}</p>
              <h3>{tr('help.portraits')}</h3>
              <p className="help-note">{tr('help.portraitsP')}</p>
              <h3>{tr('help.languageTitle')}</h3>
              <p className="help-note">{tr('help.language')}</p>
            </div>
          </div>
          <p className="settings-note">{tr('credits.helpNote')}</p>
          <div className="settings-actions settings-actions-split">
            <button type="button" className="btn-ghost-dark" onClick={openCredits} data-testid="help-open-credits">
              {tr('credits.open')}
            </button>
            <button type="button" className="btn-primary" onClick={() => setHelpOpen(false)}>
              {tr('help.ok')}
            </button>
          </div>
        </Modal>
      )}
      {confirmLeaveOpen && (
        <Modal labelledBy="leave-title" onClose={() => setConfirmLeaveOpen(false)} testId="leave-confirm-modal">
          <h2 className="archive-title" id="leave-title">
            {tr('cf.leaveTitle')}
          </h2>
          <p className="settings-note">{tr('cf.leaveNote')}</p>
          <div className="confirm-actions">
            <button type="button" className="btn-secondary" onClick={() => setConfirmLeaveOpen(false)}>
              {tr('cf.cancel')}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={performGoMenu}
              data-testid="confirm-leave-menu"
            >
              {tr('cf.leaveConfirm')}
            </button>
          </div>
        </Modal>
      )}
      {confirmNew !== null && (
        <Modal labelledBy="confirm-title" onClose={() => setConfirmNew(null)} testId="confirm-modal">
          <h2 className="archive-title" id="confirm-title">
            {confirmNew === 'guided' ? tr('cf.titleGuided') : tr('cf.title')}
          </h2>
          <p className="settings-note">{confirmNew === 'guided' ? tr('cf.noteGuided') : tr('cf.note')}</p>
          <div className="confirm-actions">
            <button type="button" className="btn-secondary" onClick={() => setConfirmNew(null)}>
              {tr('cf.cancel')}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={confirmNew === 'guided' ? doNewGuided : doNewGame}
              data-testid="confirm-new-game"
            >
              {tr('cf.start')}
            </button>
          </div>
        </Modal>
      )}
    </>
  );

  const liveRegion = (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {liveMessage}
    </div>
  );
  const recoveryTarget: RecoveryTarget | undefined = state.phase === 'start' || atMenu
    ? undefined
    : { mode: state.guided ? 'guided' : 'campaign', slot: activeSlot };

  if (state.phase === 'start' || atMenu) {
    return (
      <I18nProvider lang={settings.lang}>
        <ErrorBoundary resetTarget={recoveryTarget}>
          {liveRegion}
          <StartScreen
            hasSave={saved !== null}
            hasGuidedSave={guidedSaved !== null}
            saveNotices={saveNotice}
            onNew={requestNewGame}
            onContinue={continueGame}
            onGuided={startGuided}
            onOpenSaves={openSaves}
            onOpenArchive={() => openArchive(null)}
            onOpenSettings={openSettings}
            onOpenHelp={openHelp}
            onOpenCredits={openCredits}
          />
          {overlays}
        </ErrorBoundary>
      </I18nProvider>
    );
  }

  const railVisible =
    !journalOpen && (state.phase === 'briefing' || state.phase === 'warroom' || state.phase === 'report');

  return (
    <I18nProvider lang={settings.lang}>
    <ErrorBoundary resetTarget={recoveryTarget}>
    <div className={`app app-${state.phase}${journalOpen ? ' app-with-journal' : ''}${railVisible ? ' app-with-rail' : ''}`}>
      <a className="skip-link" href="#main-content">
        {tr('a11y.skip')}
      </a>
      {liveRegion}
      <TopBar
        state={state}
        journalOpen={journalOpen}
        onToggleJournal={() => setJournalOpen((open) => !open)}
        onOpenArchive={() => openArchive(null)}
        onOpenSettings={openSettings}
        onOpenHelp={openHelp}
        onSave={saveNow}
        onMenu={goMenu}
      />
      {state.phase === 'prologue' && <PrologueIntro onOpen={onOpenPrologue} />}
      {state.phase === 'scene' && (
        <SceneView
          key={`${state.sceneQueue[state.sceneIndex] ?? 'scene'}-${state.sceneIndex}`}
          state={state}
          onChoose={onChoose}
          onContinue={onAdvanceScene}
          onOpenTerm={(id) => openArchive(id)}
        />
      )}
      {state.phase === 'briefing' && <BriefingScreen state={state} onOpenCouncil={onOpenCouncil} onOpenTerm={(id) => openArchive(id)} />}
      {state.phase === 'warroom' &&
        (state.guided ? (
          <GuidedCouncil state={state} onConfirm={onConfirmOrders} />
        ) : state.turn >= PREC_START_TURN ? (
          <PrecCouncil
            state={state}
            onConfirm={onConfirmOrders}
            onOpenTerm={(id) => openArchive(id)}
            draftScope={draftScope ?? undefined}
            onOrdersChange={handleOrdersChange}
          />
        ) : (
          <WarRoom
            state={state}
            onConfirm={onConfirmOrders}
            onOpenTerm={(id) => openArchive(id)}
            draftScope={draftScope ?? undefined}
            onOrdersChange={handleOrdersChange}
          />
        ))}
      {state.phase === 'report' && lastReport && <ReportView state={state} report={lastReport} onNext={onNextTurn} />}
      {state.phase === 'theatre' && (
        <TheatreView
          key={state.theatreQueue[0] ? `${state.theatreQueue[0].opId}:${state.theatreQueue[0].sceneId}:${state.theatreQueue[0].phaseIndex}` : 'theatre'}
          state={state}
          onNext={onNextTheatre}
          onSkipAll={onSkipAllTheatre}
          summaryDefault={theatreSummaryDefault}
          onOpenTerm={(id) => openArchive(id)}
        />
      )}
      {state.phase === 'epilogue' && (
        <EpilogueScreen
          state={state}
          onNewGame={requestNewGame}
          onRestartGuided={doNewGuided}
          onOpenArchive={() => openArchive(null)}
          onOpenCredits={openCredits}
        />
      )}
      {railVisible && <ViewRail state={state} onOpenJournal={() => setJournalOpen(true)} />}
      {journalOpen && <Journal state={state} onClose={() => setJournalOpen(false)} />}
      {overlays}
      {saveToast && (
        <div className="toast" role="status" aria-live="polite">
          {saveToast}
        </div>
      )}
    </div>
    </ErrorBoundary>
    </I18nProvider>
  );
}
