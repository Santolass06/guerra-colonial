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
}

const DEFAULT_SETTINGS: Settings = { fontScale: 1, reduceMotion: false };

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
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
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
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [state.phase, state.turn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setArchiveOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const startNewGame = useCallback(() => {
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
    if (saved) setState(saved);
  }, [saved]);

  const onChoose = useCallback(
    (choiceId: string) => {
      setState((prev) => {
        const next = chooseOption(prev, choiceId);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const onAdvanceScene = useCallback(() => {
    setState((prev) => {
      const next = advanceScene(prev);
      persist(next);
      return next;
    });
  }, [persist]);

  const onOpenCouncil = useCallback(() => {
    setState((prev) => {
      const next = enterScenes(prev, prev.turn);
      persist(next);
      return next;
    });
  }, [persist]);

  const onConfirmOrders = useCallback(
    (orders: Orders) => {
      setState((prev) => {
        const res = resolveTurn(prev, orders);
        persist(res.state);
        return res.state;
      });
    },
    [persist],
  );

  const onNextTurn = useCallback(() => {
    setState((prev) => {
      const next = afterReport(prev);
      persist(next);
      return next;
    });
  }, [persist]);

  const lastReport = useMemo(
    () => (state.reports.length > 0 ? state.reports[state.reports.length - 1] : null),
    [state.reports],
  );

  const overlays = (
    <>
      {archiveOpen && <Archive onClose={() => setArchiveOpen(false)} />}
      {settingsOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Definições" onClick={() => setSettingsOpen(false)}>
          <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="archive-title">Definições</h2>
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
            <div className="setting-row">
              <span>Partida em curso</span>
              <button type="button" className="btn-ghost-dark" onClick={startNewGame}>
                Recomeçar do prólogo
              </button>
            </div>
            <p className="settings-note">
              O progresso é guardado automaticamente neste navegador. Atalho: Esc fecha janelas.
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
          onOpenArchive={() => setArchiveOpen(true)}
        />
        {overlays}
      </>
    );
  }

  return (
    <div className={`app app-${state.phase}`}>
      <TopBar state={state} onOpenArchive={() => setArchiveOpen(true)} onOpenSettings={() => setSettingsOpen(true)} />
      {state.phase === 'prologue' && <PrologueIntro onOpen={() => update(enterScenes(state, -1))} />}
      {state.phase === 'scene' && <SceneView state={state} onChoose={onChoose} onContinue={onAdvanceScene} />}
      {state.phase === 'briefing' && <BriefingScreen state={state} onOpenCouncil={onOpenCouncil} />}
      {state.phase === 'warroom' && <WarRoom state={state} onConfirm={onConfirmOrders} />}
      {state.phase === 'report' && lastReport && <ReportView state={state} report={lastReport} onNext={onNextTurn} />}
      {state.phase === 'epilogue' && (
        <EpilogueScreen state={state} onNewGame={startNewGame} onOpenArchive={() => setArchiveOpen(true)} />
      )}
      {overlays}
    </div>
  );
}
