import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { hasText, type GameState, type SceneBlock } from '../sim/types';
import { theatreMapFor, theatreProfileFor } from '../content/era1961/theatre';
import { theatreBlockInLang, theatreMapInLang, theatreProfileInLang } from '../content/era1961/enTheatre';
import {
  calloutsFor,
  isExposureBand,
  isHiddenExposurePhase,
  outcomeTextFor,
  outcomeTitleFor,
  phaseTitleFor,
  progressLineFor,
  sceneBlocksFor,
  sceneTitleFor,
} from '../sim/theatre';
import { SPEAKER_PORTRAITS } from '../content/era1961/portraits';
import { useI18n } from '../i18n';
import { Portrait } from './Portrait';
import { RichText } from './RichText';
import { followElement } from './scrollFollow';
import { THEATRE_MAP_COPY, TheatreMap } from './TheatreMap';
import { TheatreMapInspector, type TheatreMapSelection } from './TheatreMapInspector';
import { Modal } from './Modal';
import { publicSourceRef } from './sourceRef';
import {
  THEATRE_ZOOM_DEFAULT,
  atMaxTheatreZoom,
  atMinTheatreZoom,
  stepTheatreZoom,
} from './theatreZoom';
import {
  POINT_HIT_PRIORITY_BIAS_PX,
  WORLD_RECT,
  focusViewBox,
  mapTargetAtPosition,
  projectMapToRoot,
  projectPointToRoot,
  rectContainsPoint,
  theatreCalloutTextInLang,
  visibleMapSet,
  zoomedViewBox,
} from './theatreMapGeometry';

const MAP_TARGET_RADIUS_PX = 22;

interface TheatreViewProps {
  state: GameState;
  onNext: () => void;
  onSkipAll: () => void;
  summaryDefault: boolean;
  onOpenTerm: (entryId: string) => void;
}

function Block({
  block,
  opId,
  sceneId,
  onOpenTerm,
}: {
  block: SceneBlock;
  opId: string;
  sceneId: string;
  onOpenTerm: (id: string) => void;
}) {
  const { lang } = useI18n();
  const loc = theatreBlockInLang(opId, sceneId, block, lang);
  const localized = loc.block;
  if (localized.kind === 'speech') {
    const pid = localized.portrait ?? SPEAKER_PORTRAITS[localized.speaker ?? ''];
    return (
      <div className="speech-row">
        {pid && <Portrait id={pid} size="md" />}
        <div className="speech-block">
          <div className="speech-head">
            <span className="speech-speaker">{localized.speaker}</span>
            {localized.role && <span className="speech-role">{localized.role}</span>}
          </div>
          <p className="speech-text" lang={loc.textLang}>
            «<RichText text={localized.text} onTerm={onOpenTerm} />»
          </p>
        </div>
      </div>
    );
  }
  if (localized.kind === 'document' || localized.kind === 'report') {
    return (
      <div className="doc-block" lang={loc.textLang}>
        <p>
          <RichText text={localized.text} onTerm={onOpenTerm} />
        </p>
      </div>
    );
  }
  return (
    <p className="narrator-block" lang={loc.textLang}>
      <RichText text={localized.text} onTerm={onOpenTerm} />
    </p>
  );
}

export function theatreLiveMessageForState(state: GameState, lang: 'pt' | 'en'): string {
  const prefix = lang === 'en' ? 'Theatre of Operations' : 'Teatro de Operações';
  const cue = state.theatreQueue[0];
  const rawProfile = cue ? theatreProfileFor(cue.opId) : undefined;
  const profile = rawProfile ? theatreProfileInLang(rawProfile, lang).profile : undefined;
  const scene = cue && profile ? profile.scenes[cue.sceneId] : undefined;
  const progress = cue ? state.operationProgress[cue.opId] : undefined;
  if (!profile || !scene || !progress) return `${prefix}.`;
  return `${prefix}: ${sceneTitleFor(profile, scene, progress.exposed)}.`;
}

export function TheatreView({ state, onNext, onSkipAll, summaryDefault, onOpenTerm }: TheatreViewProps) {
  const { lang, t } = useI18n();
  const cue = state.theatreQueue[0];
  const [revealed, setRevealed] = useState(() => state.guided ? Number.MAX_SAFE_INTEGER : 1);
  const [verified, setVerified] = useState(() => Boolean(state.guided));
  const [zoom, setZoom] = useState(THEATRE_ZOOM_DEFAULT);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showFull, setShowFull] = useState(false);
  const [selection, setSelection] = useState<TheatreMapSelection | null>(null);
  const zoomRef = useRef(THEATRE_ZOOM_DEFAULT);
  const topRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const verifyRef = useRef<HTMLHeadingElement>(null);
  const mapScrollRef = useRef<HTMLDivElement>(null);
  const expandedRegionRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
    worldPerPixel: number;
    moved: boolean;
    view: 'inline' | 'expanded';
    target: { kind: 'point' | 'route'; id: string } | null;
  } | null>(null);
  const selectionTriggerRef = useRef<HTMLElement | null>(null);
  const expandTriggerRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  const cueKey = cue ? `${cue.opId}:${cue.sceneId}:${cue.phaseIndex}` : '';
  useEffect(() => {
    setRevealed(state.guided ? Number.MAX_SAFE_INTEGER : 1);
    setVerified(Boolean(state.guided));
    zoomRef.current = THEATRE_ZOOM_DEFAULT;
    setZoom(THEATRE_ZOOM_DEFAULT);
    setPan({ x: 0, y: 0 });
    setDragging(false);
    dragRef.current = null;
    setExpanded(false);
    setShowFull(false);
    setSelection(null);
    selectionTriggerRef.current = null;
    window.scrollTo({ top: 0, behavior: 'auto' });
    h1Ref.current?.focus({ preventScroll: true });
  }, [cueKey, state.guided]);

  useEffect(() => {
    setSelection(null);
    selectionTriggerRef.current = null;
  }, [summaryDefault, showFull]);

  useEffect(() => {
    const regions = [mapScrollRef.current, expandedRegionRef.current].filter(
      (el): el is HTMLDivElement => el !== null,
    );
    const listeners = regions.map((el) => {
      const onWheel = (event: WheelEvent) => {
        if (event.ctrlKey) return;
        const next = stepTheatreZoom(zoomRef.current, event.deltaY < 0 ? 1 : -1);
        if (next === zoomRef.current) return;
        event.preventDefault();
        zoomRef.current = next;
        setZoom(next);
      };
      el.addEventListener('wheel', onWheel, { passive: false });
      return { el, onWheel };
    });
    return () => {
      for (const { el, onWheel } of listeners) el.removeEventListener('wheel', onWheel);
    };
  }, [summaryDefault, showFull, expanded]);

  // Verification panel: move focus to its heading when skip or the final beat opens it.
  useLayoutEffect(() => {
    if (!verified) return;
    const target = verifyRef.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    followElement(target, 'start');
  }, [verified]);

  useLayoutEffect(() => {
    if (!showFull) return;
    const target = h1Ref.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    followElement(target, 'start');
  }, [showFull]);

  useLayoutEffect(() => {
    if (revealed > 1 && !verified) followElement(actionsRef.current);
  }, [revealed, verified]);

  if (!cue) return null;
  const rawProfile = theatreProfileFor(cue.opId);
  const progress = state.operationProgress[cue.opId];
  if (!rawProfile || !progress) return null;
  const profileLoc = theatreProfileInLang(rawProfile, lang);
  const profile = profileLoc.profile;
  const scene = profile.scenes[cue.sceneId];
  const phase = profile.phases[cue.phaseIndex];
  const rawMap = theatreMapFor(rawProfile.mapId);
  if (!scene || !phase || !rawMap) return null;
  const mapLoc = theatreMapInLang(rawMap, lang);
  const map = mapLoc.map;
  const sceneCallouts = calloutsFor(profile, scene, progress.exposed, progress.grade);
  const theatreFallback = lang === 'en' && (
    !profileLoc.translated || !mapLoc.translated || sceneCallouts.some((callout) => !hasText(callout.textEn))
  );

  const outcomeText = outcomeTextFor(profile, progress.grade, progress.exposed);
  const outcomeTitle = outcomeTitleFor(profile, progress.grade, progress.exposed);
  const progressLine = progressLineFor(profile, phase, progress.grade, progress.exposed);
  const selectedBlocks = sceneBlocksFor(profile, scene, progress.exposed, progress.grade);
  // Profiles without an authored grade variant use progress instead of a static
  // historical outcome; this also keeps hidden operations free of public narration.
  const blocks: SceneBlock[] = selectedBlocks;
  const hasLaterCue = state.theatreQueue.some(
    (other) => other.opId === cue.opId && other.phaseIndex > cue.phaseIndex,
  );
  const showOutcome =
    cue.phaseIndex === profile.phases.length - 1 || (progress.status === 'concluida' && !hasLaterCue);
  const total = Math.max(1, blocks.length);
  const shown = blocks.slice(0, Math.max(1, Math.min(total, revealed)));
  const ratio = Math.min(1, Math.max(1, revealed) / total);
  const activePoints = phase.points.slice(0, Math.max(1, Math.ceil(phase.points.length * ratio)));
  const activeRoutes = phase.routes.slice(0, Math.max(1, Math.ceil(phase.routes.length * ratio)));
  const gradeLabel = t(`th.grades.${progress.grade}` as 'th.grades.historico');
  const riskKey = `th.risk.${isExposureBand(progress.exposureRisk)}` as
    | 'th.risk.baixo'
    | 'th.risk.moderado'
    | 'th.risk.elevado'
    | 'th.risk.critico';

  const advance = () => {
    if (revealed < total) setRevealed((r) => Math.min(total, r + 1));
    else setVerified(true);
  };
  const skip = () => {
    setRevealed(total);
    setVerified(true);
  };
  const zoomBy = (direction: 1 | -1) => {
    const next = stepTheatreZoom(zoomRef.current, direction);
    if (next === zoomRef.current) return;
    zoomRef.current = next;
    setZoom(next);
  };
  const resetCamera = () => {
    zoomRef.current = THEATRE_ZOOM_DEFAULT;
    setZoom(THEATRE_ZOOM_DEFAULT);
    setPan({ x: 0, y: 0 });
  };
  const mapCopy = THEATRE_MAP_COPY[lang === 'en' ? 'en' : 'pt'];
  const mapLang = lang === 'en' ? 'en' : 'pt';
  const hidden = profile.secrecy === 'secreta' && !progress.exposed;
  const hasSetupPackage = (entry: (typeof profile.scenes)[string]) =>
    entry.blocksByGrade !== undefined && entry.calloutsByGrade !== undefined;
  const situationFor = (
    entry: (typeof profile.phases)[number],
    entryScene: (typeof profile.scenes)[string] | undefined,
  ) => {
    if (!entryScene || (hidden && !hasSetupPackage(entryScene))) return '';
    if (progress.grade !== 'historico' && !hasSetupPackage(entryScene)) return '';
    const selected = mapLang === 'en' ? entry.situationEn : entry.situationPt;
    if (hasText(selected)) return selected;
    return hasText(entry.situationPt) ? entry.situationPt : '';
  };
  const renderVisible = visibleMapSet({
    map,
    activePoints,
    activeRoutes,
    callouts: sceneCallouts,
    contextPoints: phase.points,
    contextRoutes: phase.routes,
  });
  const frameVisible = visibleMapSet({
    map,
    activePoints: phase.points,
    activeRoutes: phase.routes,
    callouts: sceneCallouts,
  });
  const focusFrame = focusViewBox(map, frameVisible, sceneCallouts);
  const camera = zoomedViewBox(focusFrame, zoom, undefined, pan);
  const cameraAtDefault = zoom === THEATRE_ZOOM_DEFAULT && pan.x === 0 && pan.y === 0;
  const mapEngaged = zoom > THEATRE_ZOOM_DEFAULT || pan.x !== 0 || pan.y !== 0;
  const onscreenActivePointIds = new Set(
    map.points
      .filter(
        (pt) => renderVisible.activePointIds.has(pt.id) && rectContainsPoint(WORLD_RECT, projectPointToRoot(pt, camera)),
      )
      .map((pt) => pt.id),
  );
  const applyPan = (next: { x: number; y: number }) => {
    const clamped = zoomedViewBox(focusFrame, zoom, undefined, next);
    setPan({
      x: clamped.x + clamped.w / 2 - (focusFrame.x + focusFrame.w / 2),
      y: clamped.y + clamped.h / 2 - (focusFrame.y + focusFrame.h / 2),
    });
  };
  const closeSelection = () => {
    const trigger = selectionTriggerRef.current;
    const fallback = selection?.view === 'expanded' ? expandedRegionRef.current : mapScrollRef.current;
    const triggerVisible = trigger?.isConnected && !trigger.closest('details:not([open])') && trigger.getClientRects().length > 0;
    const target = triggerVisible ? trigger : fallback;
    selectionTriggerRef.current = null;
    setSelection(null);
    if (target?.isConnected) target.focus({ preventScroll: true });
  };
  const selectMapTarget = (
    kind: 'point' | 'route',
    id: string,
    view: 'inline' | 'expanded',
    trigger?: HTMLElement,
  ) => {
    if (selection?.view === view && selection.kind === kind && selection.id === id) {
      closeSelection();
      return;
    }
    selectionTriggerRef.current = trigger ?? (view === 'expanded' ? expandedRegionRef.current : mapScrollRef.current);
    setSelection({ kind, id, view });
  };
  const closeExpanded = () => {
    setExpanded(false);
    setSelection(null);
    selectionTriggerRef.current = null;
  };
  const onMapKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = 48;
    const view = event.currentTarget === expandedRegionRef.current ? 'expanded' : 'inline';
    if (event.key === 'Escape' && selection?.view === view) {
      event.preventDefault();
      event.stopPropagation();
      closeSelection();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      applyPan({ x: pan.x - step, y: pan.y });
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      applyPan({ x: pan.x + step, y: pan.y });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      applyPan({ x: pan.x, y: pan.y - step });
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      applyPan({ x: pan.x, y: pan.y + step });
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomBy(1);
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault();
      zoomBy(-1);
    } else if (event.key === '0' || event.key === 'Home') {
      event.preventDefault();
      resetCamera();
    }
  };
  const mapRootViewBox = (svg: SVGSVGElement | null) => {
    const base = svg?.viewBox?.baseVal;
    return base && base.width > 0 && base.height > 0
      ? { x: base.x, y: base.y, w: base.width, h: base.height }
      : WORLD_RECT;
  };
  const mapWorldPerPixel = (
    el: HTMLDivElement,
    svg: SVGSVGElement | null,
    ctm: DOMMatrix | null,
    fallback: number,
  ) => {
    const world = mapRootViewBox(svg);
    if (ctm && ctm.a > 0) return camera.w / (world.w * ctm.a);
    if (svg) {
      const drawn = svg.getBoundingClientRect();
      const scale = Math.min(drawn.width / world.w, drawn.height / world.h);
      if (scale > 0) return camera.w / (world.w * scale);
    }
    const bounds = el.getBoundingClientRect();
    return bounds.width > 0 ? camera.w / bounds.width : fallback;
  };
  const mapTargetForPointer = (
    event: ReactPointerEvent<HTMLDivElement>,
    svg: SVGSVGElement | null,
    ctm: DOMMatrix | null,
  ) => {
    const projected = projectMapToRoot(map, camera);
    const pointById = new Map(projected.points.map((point) => [point.id, point]));
    const routeById = new Map(projected.routes.map((route) => [route.id, route]));
    const points = renderVisible.points.flatMap((point) => {
      const projectedPoint = pointById.get(point.id);
      return projectedPoint && rectContainsPoint(WORLD_RECT, projectedPoint)
        ? [{ id: point.id, x: projectedPoint.x, y: projectedPoint.y }]
        : [];
    });
    const routes = renderVisible.routes.flatMap((route) => {
      const from = pointById.get(route.from);
      const to = pointById.get(route.to);
      const projectedRoute = routeById.get(route.id);
      if (!from || !to || !projectedRoute) return [];
      return [{ id: route.id, points: [from, ...(projectedRoute.via ?? []), to] }];
    });
    if (ctm) {
      const screen = (point: { x: number; y: number }) => {
        const projectedPoint = new DOMPoint(point.x, point.y).matrixTransform(ctm);
        return { x: projectedPoint.x, y: projectedPoint.y };
      };
      return mapTargetAtPosition(
        points.map((point) => ({ id: point.id, ...screen(point) })),
        routes.map((route) => ({ id: route.id, points: route.points.map((point) => screen(point)) })),
        event.clientX,
        event.clientY,
        MAP_TARGET_RADIUS_PX,
      );
    }
    if (!svg) return null;
    const world = mapRootViewBox(svg);
    const drawn = svg.getBoundingClientRect();
    const scale = Math.min(drawn.width / world.w, drawn.height / world.h);
    if (scale <= 0) return null;
    const offsetX = drawn.left + (drawn.width - world.w * scale) / 2 - world.x * scale;
    const offsetY = drawn.top + (drawn.height - world.h * scale) / 2 - world.y * scale;
    return mapTargetAtPosition(
      points,
      routes,
      (event.clientX - offsetX) / scale,
      (event.clientY - offsetY) / scale,
      MAP_TARGET_RADIUS_PX / scale,
      POINT_HIT_PRIORITY_BIAS_PX / scale,
    );
  };
  const onMapPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const el = event.currentTarget;
    el.focus({ preventScroll: true });
    const svg = el.querySelector<SVGSVGElement>('svg.theatre-map-svg');
    const ctm = svg?.getScreenCTM() ?? null;
    const worldPerPixel = mapWorldPerPixel(el, svg, ctm, 1);
    const target = mapTargetForPointer(event, svg, ctm);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: pan.x,
      panY: pan.y,
      worldPerPixel,
      moved: false,
      view: el === expandedRegionRef.current ? 'expanded' : 'inline',
      target,
    };
    el.setPointerCapture(event.pointerId);
    setDragging(true);
  };
  const onMapPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) <= 6) return;
    drag.moved = true;
    const el = event.currentTarget;
    const svg = el.querySelector<SVGSVGElement>('svg.theatre-map-svg');
    const worldPerPixel = mapWorldPerPixel(el, svg, svg?.getScreenCTM() ?? null, drag.worldPerPixel);
    applyPan({
      x: drag.panX - dx * worldPerPixel,
      y: drag.panY - dy * worldPerPixel,
    });
  };
  const endMapDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (event.type === 'pointerup' && !drag.moved && drag.target) {
      selectMapTarget(drag.target.kind, drag.target.id, drag.view, event.currentTarget);
    }
  };
  const situationText = situationFor(phase, scene);
  const hiddenExposure = isHiddenExposurePhase(profile, phase, progress.exposed);
  const sceneTitle = sceneTitleFor(profile, scene, progress.exposed);
  const sceneEyebrow = hiddenExposure ? '' : scene.eyebrow;
  const sceneDateLabel = hiddenExposure ? '' : scene.dateLabel;

  const summary = summaryDefault && !showFull;
  const statusText = verified && !summary ? `${t('th.verify')}. ${t('th.gradeResult')}: ${gradeLabel}` : '';
  const skipAllButton = state.theatreQueue.length > 1 ? (
    <button type="button" className="btn-secondary" onClick={onSkipAll} data-action="skip-all-theatres" data-testid="skip-all-theatres">
      {t('th.skipAll')} ({state.theatreQueue.length})
    </button>
  ) : null;

  if (summary) {
    return (
      <main id="main-content" tabIndex={-1} className="theatre-screen" ref={topRef}>
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{statusText}</div>
        <section className="theatre-op-summary panel" data-testid="theatre-op-summary" data-op-id={cue.opId}>
          <p className="section-eyebrow">
            {t('th.opSummary')} · {t('th.phase')} {cue.phaseIndex + 1}/{profile.phases.length}
          </p>
          <h1 className="section-title" ref={h1Ref} tabIndex={-1}>{sceneTitle}</h1>
          {theatreFallback && <p className="i18n-note" data-testid="en-note">{t('th.enNote')}</p>}
          <p className="section-sub">{sceneDateLabel}</p>
          <p className="theatre-progress-line">
            <strong>{t('th.progress')}:</strong> {progressLine}
          </p>
          <p className="theatre-grade-row">
            <span className="theatre-grade" data-grade={progress.grade}>
              {t('th.gradeResult')}: <strong>{gradeLabel}</strong>
            </span>
            {progress.alternateHistory && <span className="alt-badge" data-testid="alternate-history">{t('th.alt')}</span>}
          </p>
          {showOutcome && (
            <p className="theatre-outcome">
              <strong>{outcomeTitle}.</strong> {outcomeText}
            </p>
          )}
          {profile.secrecy === 'secreta' && (
            <div className="theatre-secret">
              {profile.coverStory && (
                <p className="theatre-cover" data-testid="theatre-cover">
                  <strong>{t('th.coverStory')}:</strong> {profile.coverStory}
                </p>
              )}
              <p className="theatre-exposure" data-testid="theatre-exposure">
                <strong>{progress.exposed ? t('th.exposed') : t('th.hidden')}</strong> · {t('th.risk')}: {t(riskKey)}
              </p>
            </div>
          )}
          <div className="theatre-actions">
            <button type="button" className="btn-secondary" onClick={() => setShowFull(true)} data-action="show-full-theatre">
              {t('th.showPhaseMap')}
            </button>
            <button type="button" className="btn-primary btn-large" onClick={onNext} data-action="next-theatre">
              {t('sc.continue')}
            </button>
            {skipAllButton}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="theatre-screen" ref={topRef}>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{statusText}</div>
      <div className="briefing-heading">
        <p className="section-eyebrow">
          {t('th.eyebrow')} · {sceneEyebrow} · {t('th.phase')} {cue.phaseIndex + 1}/{profile.phases.length}
        </p>
        <h1 className="section-title" ref={h1Ref} tabIndex={-1}>{sceneTitle}</h1>
        {theatreFallback && (
          <p className="i18n-note" data-testid="en-note">
            {t('th.enNote')}
          </p>
        )}
        <p className="section-sub">{sceneDateLabel}</p>
      </div>

      <div className="theatre-grid">
        <div className="theatre-map-col">
          <div className="theatre-map-shell">
            <div className="theatre-map-toolbar" role="group" aria-label={t('th.mapControls')}>
              <button
                type="button"
                className="map-tool-btn"
                onClick={() => zoomBy(-1)}
                disabled={atMinTheatreZoom(zoom)}
                aria-label={t('th.zoomOut')}
                data-testid="theatre-zoom-out"
              >
                −
              </button>
              <span
                className="theatre-zoom-readout"
                role="status"
                aria-live="polite"
                aria-atomic="true"
                data-testid="theatre-zoom-readout"
              >
                {zoom}%
              </span>
              <button
                type="button"
                className="map-tool-btn"
                onClick={() => zoomBy(1)}
                disabled={atMaxTheatreZoom(zoom)}
                aria-label={t('th.zoomIn')}
                data-testid="theatre-zoom-in"
              >
                +
              </button>
              <button
                type="button"
                className="map-tool-btn map-tool-reset"
                onClick={resetCamera}
                disabled={cameraAtDefault}
                aria-label={t('th.zoomResetAria')}
                data-testid="theatre-zoom-reset"
              >
                {t('th.zoomReset')}
              </button>
              <button
                ref={expandTriggerRef}
                type="button"
                className="map-tool-btn map-tool-expand"
                onClick={() => {
                  expandTriggerRef.current?.focus();
                  setSelection(null);
                  selectionTriggerRef.current = null;
                  setExpanded(true);
                }}
                aria-haspopup="dialog"
                aria-label={t('th.mapExpandAria')}
                data-testid="theatre-map-expand"
              >
                {t('th.mapExpand')}
              </button>
            </div>
            <span id="theatre-map-pan-instructions" className="sr-only">
              {t('th.mapPanInstructions')}
            </span>
            <div
              ref={mapScrollRef}
              className={`theatre-map-scroll${dragging ? ' is-dragging' : ''}${mapEngaged ? ' is-engaged' : ''}`}
              role="region"
              aria-label={t('th.mapRegion')}
              aria-describedby="theatre-map-pan-instructions"
              tabIndex={0}
              data-map-region
              data-testid="theatre-map-scroll"
              onKeyDown={onMapKeyDown}
              onPointerDown={onMapPointerDown}
              onPointerMove={onMapPointerMove}
              onPointerUp={endMapDrag}
              onPointerCancel={endMapDrag}
            >
              <TheatreMap
                map={rawMap}
                visible={renderVisible}
                camera={camera}
                callouts={sceneCallouts}
                dateLabel={sceneDateLabel}
                lang={mapLang}
                selectedPointId={selection?.view === 'inline' && selection.kind === 'point' ? selection.id : undefined}
                selectedRouteId={selection?.view === 'inline' && selection.kind === 'route' ? selection.id : undefined}
              />
            </div>
          </div>
          <TheatreMapInspector
            map={map}
            visible={renderVisible}
            callouts={sceneCallouts}
            selection={selection}
            view="inline"
            onSelect={(kind, id, trigger) => selectMapTarget(kind, id, 'inline', trigger)}
            onClose={closeSelection}
          />
          {situationText && (
            <aside className="theatre-situation" data-testid="theatre-situation">
              <p className="theatre-situation-label">{mapCopy.situationLabel}</p>
              <p className="theatre-situation-text">{situationText}</p>
            </aside>
          )}
          <div className="theatre-mobile-legend" data-testid="theatre-mobile-legend">
            <p className="theatre-mobile-legend-label">{mapCopy.activePoints}</p>
            <ul className="theatre-mobile-pin-list">
              {map.points.map((pt, idx) =>
                onscreenActivePointIds.has(pt.id) ? (
                  <li key={pt.id}>
                    <span className="theatre-pin-badge">{idx + 1}</span>
                    {pt.label}
                  </li>
                ) : null,
              )}
            </ul>
          </div>
          <p className="theatre-map-scroll-hint" data-testid="theatre-map-scroll-hint">
            {t('th.mapScrollHint')}
          </p>
          <p className="theatre-map-caption">{t('th.mapSchematic')}</p>
          <details className="theatre-rail" data-testid="theatre-phase-nav">
            <summary>{t('th.phaseNav')}</summary>
            <nav aria-label={t('th.timeline')}>
              <ol className="theatre-phases">
                {profile.phases.map((ph, i) => (
                  <li
                    key={ph.id}
                    className={`theatre-phase ${i === cue.phaseIndex ? 'is-current' : i < cue.phaseIndex ? 'is-done' : ''}`}
                    data-phase={ph.id}
                  >
                    <span className="theatre-phase-dot" aria-hidden="true" />
                    <span className="theatre-phase-title">
                      {t('th.phase')} {i + 1} · {phaseTitleFor(profile, ph, progress.exposed)}
                    </span>
                  </li>
                ))}
              </ol>
            </nav>
          </details>
          <section className="theatre-timeline" data-testid="theatre-timeline" aria-label={t('th.timeline')}>
            <h2>{t('th.timeline')}</h2>
            <ol>
              <li data-timeline-phase={phase.id}>
                <strong>
                  {t('th.phase')} {cue.phaseIndex + 1} · {phaseTitleFor(profile, phase, progress.exposed)}
                </strong>
                <p>{progressLine}</p>
                {sceneCallouts.length > 0 && (
                  <details className="theatre-callout-details" data-testid="theatre-callout-details">
                    <summary>{t('th.calloutSources')}</summary>
                    <ul className="theatre-timeline-callouts">
                      {sceneCallouts.map((c, ci) => (
                        <li key={ci}>
                          <span className={`theatre-callout-kind kind-${c.kind}`}>{mapCopy.kind[c.kind]}</span>{' '}
                          {theatreCalloutTextInLang(c, mapLang)}
                          <small className="theatre-callout-source">
                            {mapCopy.sourcePrefix}: {publicSourceRef(c.sourceRef, lang)}
                          </small>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            </ol>
          </section>
        </div>

        <article className="theatre-stage panel">
          <div className="theatre-scene-blocks" aria-live="polite" aria-relevant="additions">
            {blocks.length === 0 ? (
              <p className="narrator-block" lang={lang === 'en' ? 'en' : undefined}><RichText text={progressLine} onTerm={onOpenTerm} /></p>
            ) : shown.map((b, i) => (
              <Block key={i} block={b} opId={cue.opId} sceneId={scene.id} onOpenTerm={onOpenTerm} />
            ))}
          </div>

          {verified ? (
            <section className="theatre-verification" data-testid="theatre-verification" aria-labelledby="theatre-verify-heading">
              <h2 className="panel-title" id="theatre-verify-heading" ref={verifyRef} tabIndex={-1}>{t('th.verify')}</h2>
              <p className="theatre-progress-line" data-testid="theatre-progress-line">
                <strong>{t('th.progress')}:</strong> {progressLine}
              </p>
              <p className="theatre-grade-row">
                <span className="theatre-grade" data-grade={progress.grade}>
                  {t('th.gradeResult')}: <strong>{gradeLabel}</strong>
                </span>
                {progress.alternateHistory && (
                  <span className="alt-badge" data-testid="alternate-history">
                    {t('th.alt')}
                  </span>
                )}
              </p>
              {showOutcome && (
                <p className="theatre-outcome">
                  <strong>{outcomeTitle}.</strong> {outcomeText}
                </p>
              )}
              {profile.secrecy === 'secreta' && (
                <div className="theatre-secret">
                  {profile.coverStory && (
                    <p className="theatre-cover" data-testid="theatre-cover">
                      <strong>{t('th.coverStory')}:</strong> {profile.coverStory}
                    </p>
                  )}
                  <p className="theatre-exposure" data-testid="theatre-exposure">
                    <strong>{progress.exposed ? t('th.exposed') : t('th.hidden')}</strong> · {t('th.risk')}: {t(riskKey)}
                  </p>
                </div>
              )}
              <div className="theatre-actions" ref={actionsRef}>
                <button type="button" className="btn-primary btn-large" onClick={onNext} data-action="next-theatre">
                  {t('sc.continue')}
                </button>
                {skipAllButton}
              </div>
            </section>
          ) : (
            <div className="theatre-actions" ref={actionsRef}>
              <button type="button" className="btn-secondary btn-large skip-theatre-btn" onClick={skip} data-action="skip-theatre">
                {t('th.skip')}
              </button>
              <button type="button" className="btn-primary btn-large" onClick={advance} data-action="theatre-next-beat">
                {t('sc.next')}
              </button>
              {skipAllButton}
            </div>
          )}
        </article>
      </div>
      {expanded && (
        <Modal
          labelledBy="theatre-map-dialog-title"
          onClose={closeExpanded}
          shouldCloseOnEscape={() => {
            if (selection?.view !== 'expanded') return true;
            closeSelection();
            return false;
          }}
          className="theatre-map-modal"
          backdropClassName="theatre-map-backdrop"
          testId="theatre-map-dialog"
        >
          <header className="theatre-map-modal-head">
            <div>
              <p className="section-eyebrow">
                {t('th.mapExpandedEyebrow')} · {sceneTitle}
              </p>
              <h2 id="theatre-map-dialog-title" className="theatre-map-modal-title">
                {map.title}
              </h2>
            </div>
            <button
              type="button"
              className="btn-ghost-dark theatre-map-close"
              onClick={closeExpanded}
              data-testid="theatre-map-close"
            >
              {t('th.mapClose')}
            </button>
          </header>
          <div className="theatre-map-modal-body">
            <div className="theatre-map-modal-canvas">
              <div
                ref={expandedRegionRef}
                className={`theatre-map-scroll${dragging ? ' is-dragging' : ''}${mapEngaged ? ' is-engaged' : ''}`}
                role="region"
                aria-label={t('th.mapRegionExpanded')}
                aria-describedby="theatre-map-pan-instructions"
                tabIndex={0}
                data-map-region
                data-testid="theatre-map-region-expanded"
                onKeyDown={onMapKeyDown}
                onPointerDown={onMapPointerDown}
                onPointerMove={onMapPointerMove}
                onPointerUp={endMapDrag}
                onPointerCancel={endMapDrag}
              >
                <TheatreMap
                  map={rawMap}
                  visible={renderVisible}
                  camera={camera}
                  callouts={sceneCallouts}
                  dateLabel={sceneDateLabel}
                  lang={mapLang}
                  variant="expanded"
                  testId="theatre-map-expanded"
                  selectedPointId={selection?.view === 'expanded' && selection.kind === 'point' ? selection.id : undefined}
                  selectedRouteId={selection?.view === 'expanded' && selection.kind === 'route' ? selection.id : undefined}
                />
              </div>
            </div>
            <section className="theatre-legend" aria-label={t('th.mapLegend')} role="region" tabIndex={0}>
              <h3>{t('th.mapLegend')}</h3>
              <TheatreMapInspector
                map={map}
                visible={renderVisible}
                callouts={sceneCallouts}
                selection={selection}
                view="expanded"
                onSelect={(kind, id, trigger) => selectMapTarget(kind, id, 'expanded', trigger)}
                onClose={closeSelection}
              />
              {sceneCallouts.length > 0 && (
                <div className="theatre-legend-callouts" data-testid="theatre-legend-callouts">
                  <h4>{mapCopy.calloutsHeading}</h4>
                  <ul className="theatre-legend-list">
                    {sceneCallouts.map((c, ci) => (
                      <li key={ci}>
                        <span className={`theatre-callout-kind kind-${c.kind}`}>{mapCopy.kind[c.kind]}</span>{' '}
                        <span className="theatre-legend-text">
                          {theatreCalloutTextInLang(c, mapLang)}
                          <small className="theatre-callout-source">
                            {mapCopy.sourcePrefix}: {publicSourceRef(c.sourceRef, lang)}
                          </small>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="theatre-legend-note">{t('th.mapLegendNote')}</p>
            </section>
          </div>
        </Modal>
      )}
    </main>
  );
}
