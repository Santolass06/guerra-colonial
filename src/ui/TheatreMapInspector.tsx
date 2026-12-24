import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useI18n, type I18nKey } from '../i18n';
import type { OperationCallout, TheatreMapDef } from '../sim/theatre';
import { publicSourceRef } from './sourceRef';
import { THEATRE_MAP_COPY } from './TheatreMap';
import { theatreCalloutTextInLang, type VisibleMapSet } from './theatreMapGeometry';

export interface TheatreMapSelection {
  kind: 'point' | 'route';
  id: string;
  view: 'inline' | 'expanded';
}

interface TheatreMapInspectorProps {
  map: TheatreMapDef;
  visible: VisibleMapSet;
  callouts: OperationCallout[];
  selection: TheatreMapSelection | null;
  view: 'inline' | 'expanded';
  onSelect: (kind: 'point' | 'route', id: string, trigger: HTMLButtonElement) => void;
  onClose: () => void;
}

export function TheatreMapInspector({
  map,
  visible,
  callouts,
  selection,
  view,
  onSelect,
  onClose,
}: TheatreMapInspectorProps) {
  const { lang, t } = useI18n();
  const copy = THEATRE_MAP_COPY[lang === 'en' ? 'en' : 'pt'];
  const kindLabel = (key: I18nKey, fallback: string): string => {
    const label = t(key);
    return label === key ? fallback : label;
  };
  const selected = selection?.view === view ? selection : null;
  const selectedPoint = selected?.kind === 'point'
    ? visible.points.find((point) => point.id === selected.id)
    : undefined;
  const selectedRoute = selected?.kind === 'route'
    ? visible.routes.find((route) => route.id === selected.id)
    : undefined;
  const pointById = new Map(map.points.map((point) => [point.id, point]));
  const selectedTitle = selectedPoint?.label ?? (selectedRoute
    ? `${pointById.get(selectedRoute.from)?.label ?? selectedRoute.from} → ${pointById.get(selectedRoute.to)?.label ?? selectedRoute.to}`
    : '');
  const selectedKind = selectedPoint
    ? kindLabel(`th.pointKind.${selectedPoint.kind}` as I18nKey, selectedPoint.kind)
    : selectedRoute
      ? kindLabel(`th.routeKind.${selectedRoute.kind}` as I18nKey, selectedRoute.kind)
      : '';
  const selectedActive = selectedPoint
    ? visible.activePointIds.has(selectedPoint.id)
    : selectedRoute
      ? visible.activeRouteIds.has(selectedRoute.id)
      : false;
  const selectedCallouts = selected
    ? callouts.filter((callout) => selected.kind === 'point' ? callout.pointId === selected.id : callout.routeId === selected.id)
    : [];
  const hasSelection = selected !== null;
  const GroupLabel = view === 'expanded' ? 'h4' : 'p';
  const listClass = view === 'expanded' ? 'theatre-legend-list' : 'theatre-map-inspector-list';

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || !hasSelection) return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  };

  const groups = (
    <>
      <div>
        <GroupLabel className="theatre-map-inspector-group-label">{t('th.mapLegendPoints')}</GroupLabel>
        <ul className={listClass}>
          {visible.points.map((point) => (
            <li key={point.id}>
              <button
                type="button"
                className="theatre-map-inspector-button"
                data-map-inspect-point={point.id}
                aria-pressed={selected?.kind === 'point' && selected.id === point.id}
                onClick={(event) => onSelect('point', point.id, event.currentTarget)}
              >
                <span className={`legend-dot legend-point-${point.kind}`} aria-hidden="true" />
                <span className="theatre-legend-text">
                  {point.label}
                  <small> · {kindLabel(`th.pointKind.${point.kind}` as I18nKey, point.kind)}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <GroupLabel className="theatre-map-inspector-group-label">{t('th.mapLegendRoutes')}</GroupLabel>
        <ul className={listClass}>
          {visible.routes.map((route) => {
            const from = pointById.get(route.from)?.label ?? route.from;
            const to = pointById.get(route.to)?.label ?? route.to;
            return (
              <li key={route.id}>
                <button
                  type="button"
                  className="theatre-map-inspector-button"
                  data-map-inspect-route={route.id}
                  aria-pressed={selected?.kind === 'route' && selected.id === route.id}
                  onClick={(event) => onSelect('route', route.id, event.currentTarget)}
                >
                  <span className={`legend-line legend-route-${route.kind}`} aria-hidden="true" />
                  <span className="theatre-legend-text">
                    {from} → {to}
                    <small> · {kindLabel(`th.routeKind.${route.kind}` as I18nKey, route.kind)}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );

  return (
    <div
      className={`theatre-map-inspector theatre-map-inspector-${view}`}
      role="group"
      aria-label={t('th.mapInspector')}
      data-testid={`theatre-map-inspector-${view}`}
      onKeyDown={onKeyDown}
    >
      <div
        className={`theatre-map-selection${hasSelection ? '' : ' is-empty'}`}
        data-testid={hasSelection ? `theatre-map-selection-${view}` : undefined}
      >
        <div className="theatre-map-selection-copy" role="status" aria-live="polite" aria-atomic="true">
          {hasSelection ? (
            <>
              <strong className="theatre-map-selection-title">{selectedTitle}</strong>
              <span className="theatre-map-selection-meta">
                {selectedKind} · {selectedActive ? t('th.mapActive') : t('th.mapContext')}
              </span>
              {selectedCallouts.length > 0 && (
                <ul className="theatre-map-selection-callouts">
                  {selectedCallouts.map((callout, index) => (
                    <li key={`${callout.kind}-${index}`}>
                      <span className={`theatre-callout-kind kind-${callout.kind}`}>{copy.kind[callout.kind]}</span>{' '}
                      {theatreCalloutTextInLang(callout, lang)}
                      <small className="theatre-callout-source">
                        {copy.sourcePrefix}: {publicSourceRef(callout.sourceRef, lang)}
                      </small>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : null}
        </div>
        {hasSelection && (
          <button
            type="button"
            className="btn-secondary theatre-map-selection-close"
            onClick={onClose}
            data-testid={`theatre-map-selection-close-${view}`}
          >
            {t('th.mapSelectionClose')}
          </button>
        )}
      </div>
      {view === 'inline' ? (
        <details className="theatre-map-inspector-links">
          <summary>{t('th.mapInspectorList')} ({visible.points.length + visible.routes.length})</summary>
          <div className="theatre-map-inspector-grid">{groups}</div>
        </details>
      ) : (
        <div className="theatre-legend-grid">{groups}</div>
      )}
    </div>
  );
}
