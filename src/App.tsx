import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GameState, Orders } from './sim/types';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  enterScenes,
  resolveTurn,
  startPrologue,
  STATE_VERSION,
} from './sim/engine';
import {
  audioDirector,
  cueForState,
  DEFAULT_AUDIO_SETTINGS,
  normalizeAudioSettings,
  sfx,
  tensionTier,
  type AudioSettings,
} from './audio';
import { TopBar } from './ui/TopBar';
import { Archive } from './ui/Archive';
import { BriefingScreen, EpilogueScreen, PrologueIntro, StartScreen } from './ui/Screens';
import { SceneView } from './ui/SceneView';
import { WarRoom } from './ui/WarRoom';
import { ReportView } from './ui/ReportView';

const SAVE_KEY = 'guerra-colonial-save-v1';
const SETTINGS_KEY = 'guerra-colonial-settings-v1';

interface Settings {
  fontScale: number;
  reduceMotion: boolean;
  audio: AudioSettings;
}

const DEFAULT_SETTINGS: Settings = { fontScale: 1, reduceMotion: false, audio: DEFAULT_AUDIO_SETTINGS };

function loadSave(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || parsed.version !== STATE_VERSION || parsed.phase === 'start') return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings> & { audio?: Partial<AudioSettings> };
    const fontScale = typeof parsed.fontScale === 'number' ? Math.max(0.88, Math.min(1.34, parsed.fontScale)) : 1;
    return {
      fontScale,
      reduceMotion: parsed.reduceMotion === true,
      audio: normalizeAudioSettings(parsed.audio),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [state, setState] = useState<GameState>(() => createInitialState(1961));
  const [saved, setSaved] = useState<GameState | null>(() => loadSave());
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  const persist = useCallback((next: GameState) => {
    try {
      if (next.phase !== 'start') {
        localStorage.setItem(SAVE_KEY, JSON.stringify(next));
        setSaved(next);
      }
    } catch {
      /* storage not available: keep playing in memory */
    }
  }, []);

  const update = useCallback(
    (next: GameState) => {
      setState(next);
      persist(next);
    },
    [persist],
  );

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(settings.fontScale));
    document.body.classList.toggle('reduce-motion', settings.reduceMotion);
    audioDirector.setSettings(settings.audio);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [state.phase, state.turn]);

  // Music director: one cue per phase, tension layer from state, duck under scenes and overlays.
  useEffect(() => {
    audioDirector.setCue(
      cueForState(state),
      tensionTier(state),
      state.phase === 'scene' || archiveOpen || settingsOpen,
    );
  }, [state, archiveOpen, settingsOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setArchiveOpen(false);
        setSettingsOpen(false);
      }
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'm') {
        setSettings((s) => ({ ...s, audio: { ...s.audio, mute: !s.audio.mute } }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const startNewGame = useCallback(() => {
    audioDirector.unlock();
    sfx('click');
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* ignore */
    }
    setSaved(null);
    setArchiveOpen(false);
    setSettingsOpen(false);
    setState(startPrologue(createInitialState(1961)));
  }, []);

  const continueGame = useCallback(() => {
    audioDirector.unlock();
    sfx('click');
    if (saved) setState(saved);
  }, [saved]);

  const onChoose = useCallback(
    (choiceId: string) => {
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
    sfx('paper');
    setState((prev) => {
      const next = enterScenes(prev, prev.turn);
      persist(next);
      return next;
    });
  }, [persist]);

  const onConfirmOrders = useCallback(
    (orders: Orders) => {
      sfx('resolve');
      setState((prev) => {
        const res = resolveTurn(prev, orders);
        persist(res.state);
        return res.state;
      });
    },
    [persist],
  );

  const onNextTurn = useCallback(() => {
    sfx('page');
    setState((prev) => {
      if (prev.phase === 'report' && prev.turn >= 5) sfx('boom');
      const next = afterReport(prev);
      persist(next);
      return next;
    });
  }, [persist]);

  const openArchive = useCallback(() => {
    audioDirector.unlock();
    sfx('modal');
    setArchiveOpen(true);
  }, []);

  const openSettings = useCallback(() => {
    sfx('modal');
    setSettingsOpen(true);
  }, []);

  const lastReport = useMemo(
    () => (state.reports.length > 0 ? state.reports[state.reports.length - 1] : null),
    [state.reports],
  );

  const updateAudio = useCallback((patch: Partial<AudioSettings>) => {
    setSettings((s) => ({ ...s, audio: { ...s.audio, ...patch } }));
  }, []);

  const overlays = (
    <>
      {archiveOpen && <Archive onClose={() => setArchiveOpen(false)} />}
      {settingsOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Definições" onClick={() => setSettingsOpen(false)}>
          <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="archive-title">Definições</h2>
            <div className="setting-group-title">Leitura</div>
            <div className="setting-row">
              <span>Tamanho do texto</span>
              <div className="setting-controls">
                <button
                  type="button"
                  className="btn-ghost-dark"
                  onClick={() => setSettings((s) => ({ ...s, fontScale: Math.max(0.9, Math.round((s.fontScale - 0.08) * 100) / 100) }))}
                  aria-label="Diminuir texto"
                >
                  A−
                </button>
                <span className="setting-value">{Math.round(settings.fontScale * 100)}%</span>
                <button
                  type="button"
                  className="btn-ghost-dark"
                  onClick={() => setSettings((s) => ({ ...s, fontScale: Math.min(1.32, Math.round((s.fontScale + 0.08) * 100) / 100) }))}
                  aria-label="Aumentar texto"
                >
                  A+
                </button>
              </div>
            </div>
            <div className="setting-row">
              <span>Reduzir animações</span>
              <button
                type="button"
                className={`toggle ${settings.reduceMotion ? 'is-on' : ''}`}
                role="switch"
                aria-checked={settings.reduceMotion}
                onClick={() => setSettings((s) => ({ ...s, reduceMotion: !s.reduceMotion }))}
              >
                {settings.reduceMotion ? 'Ligado' : 'Desligado'}
              </button>
            </div>

            <div className="setting-group-title">Som</div>
            <div className="setting-row">
              <span>Sem som <small>(tecla M)</small></span>
              <button
                type="button"
                className={`toggle ${settings.audio.mute ? 'is-on' : ''}`}
                role="switch"
                aria-checked={settings.audio.mute}
                onClick={() => {
                  updateAudio({ mute: !settings.audio.mute });
                  if (settings.audio.mute) sfx('modal');
                }}
                data-testid="audio-mute"
              >
                {settings.audio.mute ? 'Ligado' : 'Desligado'}
              </button>
            </div>
            <label className="setting-row setting-slider">
              <span>Música</span>
              <span className="setting-controls">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.audio.music * 100)}
                  onChange={(e) => updateAudio({ music: Number(e.target.value) / 100 })}
                  aria-label="Volume da música"
                />
                <span className="setting-value">{Math.round(settings.audio.music * 100)}%</span>
              </span>
            </label>
            <label className="setting-row setting-slider">
              <span>Efeitos</span>
              <span className="setting-controls">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.audio.sfx * 100)}
                  onChange={(e) => updateAudio({ sfx: Number(e.target.value) / 100 })}
                  aria-label="Volume dos efeitos"
                />
                <span className="setting-value">{Math.round(settings.audio.sfx * 100)}%</span>
              </span>
            </label>
            <div className="setting-row">
              <span>Sons reduzidos <small>(música e papeis mais discretos)</small></span>
              <button
                type="button"
                className={`toggle ${settings.audio.reduced ? 'is-on' : ''}`}
                role="switch"
                aria-checked={settings.audio.reduced}
                onClick={() => updateAudio({ reduced: !settings.audio.reduced })}
              >
                {settings.audio.reduced ? 'Ligado' : 'Desligado'}
              </button>
            </div>

            <div className="setting-group-title">Partida</div>
            <div className="setting-row">
              <span>Partida em curso</span>
              <button type="button" className="btn-ghost-dark" onClick={startNewGame}>
                Recomeçar do prólogo
              </button>
            </div>
            <p className="settings-note">
              O progresso é guardado automaticamente neste navegador. Atalhos: Esc fecha janelas; M liga ou desliga o som. A
              música é original e gerada em tempo real pelo próprio jogo.
            </p>
            <div className="settings-actions">
              <button type="button" className="btn-primary" onClick={() => setSettingsOpen(false)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (state.phase === 'start') {
    return (
      <>
        <StartScreen
          hasSave={saved !== null}
          onNew={startNewGame}
          onContinue={continueGame}
          onOpenArchive={openArchive}
        />
        {overlays}
      </>
    );
  }

  return (
    <div className={`app app-${state.phase}`}>
      <TopBar state={state} onOpenArchive={openArchive} onOpenSettings={openSettings} />
      {state.phase === 'prologue' && <PrologueIntro onOpen={() => update(enterScenes(state, -1))} />}
      {state.phase === 'scene' && <SceneView state={state} onChoose={onChoose} onContinue={onAdvanceScene} />}
      {state.phase === 'briefing' && <BriefingScreen state={state} onOpenCouncil={onOpenCouncil} />}
      {state.phase === 'warroom' && <WarRoom state={state} onConfirm={onConfirmOrders} />}
      {state.phase === 'report' && lastReport && <ReportView state={state} report={lastReport} onNext={onNextTurn} />}
      {state.phase === 'epilogue' && (
        <EpilogueScreen state={state} onNewGame={startNewGame} onOpenArchive={openArchive} />
      )}
      {overlays}
    </div>
  );
}
