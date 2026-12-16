import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameState, Orders } from './sim/types';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  enterScenes,
  resolveTurn,
  startPrologue,
} from './sim/engine';
import { safeParseSave } from './sim/persist';
import { TURN_INFO } from './content/era1961/briefings';
import { getEnding, type EndingId } from './content/era1961/endings';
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
import { Modal } from './ui/Modal';

const SAVE_KEY = 'guerra-colonial-save-v1';
const SETTINGS_KEY = 'guerra-colonial-settings-v1';

interface Settings {
  fontScale: number;
  reduceMotion: boolean;
  audio: AudioSettings;
}

const DEFAULT_SETTINGS: Settings = { fontScale: 1, reduceMotion: false, audio: DEFAULT_AUDIO_SETTINGS };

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

function bootSave(): { state: GameState | null; corrupt: boolean } {
  try {
    return safeParseSave(localStorage.getItem(SAVE_KEY));
  } catch {
    return { state: null, corrupt: false };
  }
}

export default function App() {
  const [boot] = useState(() => bootSave());
  const [state, setState] = useState<GameState>(() => createInitialState(1961));
  const [saved, setSaved] = useState<GameState | null>(boot.state);
  const [saveNotice, setSaveNotice] = useState<boolean>(boot.corrupt);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<string | null>(null);
  const [atMenu, setAtMenu] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const lastAdvanceRef = useRef(0);
  const lastCouncilRef = useRef(0);

  useEffect(() => {
    if (boot.corrupt) {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {
        /* ignore */
      }
    }
  }, [boot.corrupt]);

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

  const overlayOpen = archiveOpen || settingsOpen || confirmNewOpen || helpOpen;

  // Music director: one cue per phase, tension layer from state, duck under scenes and overlays.
  useEffect(() => {
    audioDirector.setCue(cueForState(state), tensionTier(state), state.phase === 'scene' || overlayOpen);
  }, [state, overlayOpen]);

  // Screen-reader live message + document title for every phase/scene.
  const liveMessage = useMemo(() => {
    switch (state.phase) {
      case 'start':
        return 'Ecrã de título: 1961, O Ano Horrível.';
      case 'prologue':
        return 'Prólogo. Carta de abertura do gabinete.';
      case 'scene': {
        const sc = currentScene(state);
        return sc ? `Cena: ${sc.title}. ${sc.dateLabel}.` : 'Cena em curso.';
      }
      case 'briefing':
        return `Abertura do trimestre: ${TURN_INFO[Math.max(0, state.turn)].period}.`;
      case 'warroom':
        return `Mesa do Conselho: decisões do trimestre ${TURN_INFO[Math.max(0, state.turn)].short}.`;
      case 'report':
        return `Relatório de situação: ${TURN_INFO[Math.max(0, state.turn)].period}.`;
      case 'epilogue': {
        const e = getEnding((state.endingId ?? 'abril') as EndingId, state);
        return `Epílogo: ${e.title}.`;
      }
    }
  }, [state]);

  useEffect(() => {
    document.title = `1961 · O Ano Horrível — ${liveMessage}`;
  }, [liveMessage]);

  // Move scroll and keyboard focus to the new main heading on every major transition.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (overlayOpen) return;
    const id = window.setTimeout(() => {
      const h = document.querySelector<HTMLElement>('main h1');
      if (h) {
        h.setAttribute('tabindex', '-1');
        h.focus({ preventScroll: true });
      }
    }, 40);
    return () => window.clearTimeout(id);
  }, [state.phase, state.turn, state.sceneIndex, overlayOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'm') {
        setSettings((s) => ({ ...s, audio: { ...s.audio, mute: !s.audio.mute } }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const doNewGame = useCallback(() => {
    audioDirector.unlock();
    sfx('click');
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* ignore */
    }
    const fresh = startPrologue(createInitialState(1961));
    setSaved(null);
    setAtMenu(false);
    setArchiveOpen(false);
    setSettingsOpen(false);
    setConfirmNewOpen(false);
    setHelpOpen(false);
    setSaveNotice(false);
    setState(fresh);
    persist(fresh);
  }, [persist]);

  const requestNewGame = useCallback(() => {
    audioDirector.unlock();
    if (saved || state.phase !== 'start') {
      sfx('modal');
      setConfirmNewOpen(true);
    } else {
      doNewGame();
    }
  }, [saved, state.phase, doNewGame]);

  const continueGame = useCallback(() => {
    audioDirector.unlock();
    sfx('click');
    setAtMenu(false);
    if (saved) setState(saved);
  }, [saved]);

  const showToast = useCallback((msg: string) => {
    setSaveToast(msg);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setSaveToast(null), 2600);
  }, []);

  const saveNow = useCallback(() => {
    audioDirector.unlock();
    sfx('paper');
    persist(state);
    showToast('Progresso guardado');
  }, [persist, state, showToast]);

  const goMenu = useCallback(() => {
    audioDirector.unlock();
    sfx('modal');
    persist(state);
    setArchiveOpen(false);
    setSettingsOpen(false);
    setHelpOpen(false);
    setConfirmNewOpen(false);
    setAtMenu(true);
  }, [persist, state]);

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
    const now = performance.now();
    if (now - lastAdvanceRef.current < 450) return;
    lastAdvanceRef.current = now;
    sfx('page');
    setState((prev) => {
      if (prev.phase === 'report' && prev.turn >= 5) sfx('boom');
      const next = afterReport(prev);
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

  const lastReport = useMemo(
    () => (state.reports.length > 0 ? state.reports[state.reports.length - 1] : null),
    [state.reports],
  );

  const updateAudio = useCallback((patch: Partial<AudioSettings>) => {
    setSettings((s) => ({ ...s, audio: { ...s.audio, ...patch } }));
  }, []);

  const overlays = (
    <>
      {archiveOpen && <Archive onClose={() => setArchiveOpen(false)} initialEntryId={archiveTarget} />}
      {settingsOpen && (
        <Modal labelledBy="settings-title" onClose={() => setSettingsOpen(false)} testId="settings-modal">
          <h2 className="archive-title" id="settings-title">
            Definições
          </h2>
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
              <span className="setting-value" aria-live="polite">
                {Math.round(settings.fontScale * 100)}%
              </span>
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
              aria-label="Reduzir animações"
              onClick={() => setSettings((s) => ({ ...s, reduceMotion: !s.reduceMotion }))}
            >
              {settings.reduceMotion ? 'Ligado' : 'Desligado'}
            </button>
          </div>

          <div className="setting-group-title">Som</div>
          <div className="setting-row">
            <span>
              Sem som <small>(tecla M)</small>
            </span>
            <button
              type="button"
              className={`toggle ${settings.audio.mute ? 'is-on' : ''}`}
              role="switch"
              aria-checked={settings.audio.mute}
              aria-label="Sem som"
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
            <span>
              Sons reduzidos <small>(música e papéis mais discretos)</small>
            </span>
            <button
              type="button"
              className={`toggle ${settings.audio.reduced ? 'is-on' : ''}`}
              role="switch"
              aria-checked={settings.audio.reduced}
              aria-label="Sons reduzidos"
              onClick={() => updateAudio({ reduced: !settings.audio.reduced })}
            >
              {settings.audio.reduced ? 'Ligado' : 'Desligado'}
            </button>
          </div>

          <div className="setting-group-title">Partida</div>
          <div className="setting-row">
            <span>Partida em curso</span>
            <button type="button" className="btn-ghost-dark" onClick={requestNewGame}>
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
        </Modal>
      )}
      {helpOpen && (
        <Modal labelledBy="help-title" onClose={() => setHelpOpen(false)} testId="help-modal">
          <h2 className="archive-title" id="help-title">
            Como ler o gabinete
          </h2>
          <div className="help-grid">
            <div>
              <h3>Indicadores nacionais (0–100)</h3>
              <ul>
                <li><strong>Tesouro</strong> — reservas em milhares de contos. Se ficarem negativas, há crédito e cortes.</li>
                <li><strong>Economia</strong> — crescimento, investimento e confiança.</li>
                <li><strong>Autoridade</strong> — capacidade do Governo para impor as suas decisões às elites e ao aparelho do Estado.</li>
                <li><strong>Exército</strong> — coesão e lealdade das Forças Armadas; cai com purgas, baixas e cansaço.</li>
                <li><strong>Opinião</strong> — moral do País e cansaço da guerra.</li>
                <li><strong>Internacional</strong> — prestígio de Portugal na ONU e junto dos aliados.</li>
                <li><strong>Ordem interna</strong> — controlo da dissidência pela PIDE, censura e polícia.</li>
              </ul>
              <p className="help-note">
                O clima nos quartéis não tem número: lê-se nos relatórios, nas notícias e nas cenas. Quando o risco de
                golpe sobe, os avisos aparecem nos relatórios e nas falas dos ministros.
              </p>
            </div>
            <div>
              <h3>Angola</h3>
              <ul>
                <li><strong>Controlo</strong> — presença efectiva do Estado no território (0–100%).</li>
                <li><strong>Guerrilha</strong> — força da insurgência: homens, armas e redes (0–100).</li>
                <li><strong>Apoio</strong> — colaboração das populações com a administração (0–100).</li>
                <li><strong>Equipamento</strong> — material, aviação de transporte, comunicações e logística (0–100).</li>
                <li><strong>Tropas</strong> — milhares de homens em campanha.</li>
              </ul>
              <h3>Dois tipos de texto</h3>
              <p className="help-note">
                As caixas em letra de máquina de escrever são <strong>documentos e jornais da época</strong> (relatórios
                reservados, decretos, telegramas). A prosa normal é <strong>narração e drama</strong>: as cenas e os
                diálogos são ficção histórica construída sobre factos documentados.
              </p>
              <h3>Retratos</h3>
              <p className="help-note">
                As fotografias históricas trazem o crédito do fotógrafo por baixo. As ilustrações — personagens
                ficcionais ou figuras sem fotografia livre — não têm crédito de fotógrafo. Clica nas palavras
                sublinhadas (Cotonang, UPA, sanzalas…) para abrir o Arquivo.
              </p>
            </div>
          </div>
          <div className="settings-actions">
            <button type="button" className="btn-primary" onClick={() => setHelpOpen(false)}>
              Entendido
            </button>
          </div>
        </Modal>
      )}
      {confirmNewOpen && (
        <Modal labelledBy="confirm-title" onClose={() => setConfirmNewOpen(false)} testId="confirm-modal">
          <h2 className="archive-title" id="confirm-title">
            Começar um novo governo?
          </h2>
          <p className="settings-note">
            O progresso guardado será perdido: o novo prólogo substitui a partida em curso. As definições mantêm-se.
          </p>
          <div className="confirm-actions">
            <button type="button" className="btn-secondary" onClick={() => setConfirmNewOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn-primary" onClick={doNewGame} data-testid="confirm-new-game">
              Começar de novo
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

  if (state.phase === 'start' || atMenu) {
    return (
      <>
        {liveRegion}
        <StartScreen
          hasSave={saved !== null}
          saveNotice={saveNotice}
          onNew={requestNewGame}
          onContinue={continueGame}
          onOpenArchive={() => openArchive(null)}
          onOpenSettings={openSettings}
        />
        {overlays}
      </>
    );
  }

  return (
    <div className={`app app-${state.phase}`}>
      <a className="skip-link" href="#main-content">
        Saltar para o conteúdo principal
      </a>
      {liveRegion}
      <TopBar
        state={state}
        onOpenArchive={() => openArchive(null)}
        onOpenSettings={openSettings}
        onOpenHelp={openHelp}
        onSave={saveNow}
        onMenu={goMenu}
      />
      {state.phase === 'prologue' && <PrologueIntro onOpen={() => update(enterScenes(state, -1))} />}
      {state.phase === 'scene' && (
        <SceneView state={state} onChoose={onChoose} onContinue={onAdvanceScene} onOpenTerm={(id) => openArchive(id)} />
      )}
      {state.phase === 'briefing' && <BriefingScreen state={state} onOpenCouncil={onOpenCouncil} onOpenTerm={(id) => openArchive(id)} />}
      {state.phase === 'warroom' && <WarRoom state={state} onConfirm={onConfirmOrders} onOpenTerm={(id) => openArchive(id)} />}
      {state.phase === 'report' && lastReport && <ReportView state={state} report={lastReport} onNext={onNextTurn} />}
      {state.phase === 'epilogue' && (
        <EpilogueScreen state={state} onNewGame={requestNewGame} onOpenArchive={() => openArchive(null)} />
      )}
      {overlays}
      {saveToast && (
        <div className="toast" role="status" aria-live="polite">
          {saveToast}
        </div>
      )}
    </div>
  );
}
