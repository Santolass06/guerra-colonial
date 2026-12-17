import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import type { GameState, TheatreId } from '../sim/types';
import {
  BAND_LABELS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  LAYER_LABELS,
  MAP_BANDS,
  deriveStrategicMap,
  type Band,
  type MapLayer,
  type MapMarker,
  type MapTextSection,
  type MarkerCategory,
  type OpSummary,
  type StrategicMapModel,
  type TheatreMapView,
} from '../sim/strategicMap';
import { useI18n, type I18nKey, type Lang } from '../i18n';
import { Modal } from './Modal';
import { MapGlyph } from './MapGlyph';
import { journalTheatreName } from './journalData';

export type StrategicMapVariant = 'rail' | 'expanded';
type BandLayer = 'estado' | 'guerrilha' | 'apoio';

const LAYERS: MapLayer[] = ['estado', 'guerrilha', 'apoio', 'decisoes'];
const BAND_LAYERS: BandLayer[] = ['estado', 'guerrilha', 'apoio'];
const BAND_ORDER: Record<BandLayer, Band[]> = {
  estado: ['alto', 'medio', 'baixo'],
  guerrilha: ['baixo', 'medio', 'alto'],
  apoio: ['alto', 'medio', 'baixo'],
};
export const THEATRE_IDS: TheatreId[] = ['angola', 'guine', 'mocambique'];

export function mapLayerLabel(layer: MapLayer, lang: Lang): string {
  return lang === 'en' ? LAYER_LABELS[layer].en : LAYER_LABELS[layer].pt;
}

export function mapBandLabel(layer: BandLayer, band: Band, lang: Lang): string {
  return lang === 'en' ? BAND_LABELS[layer][band].en : BAND_LABELS[layer][band].pt;
}

export function mapCategoryLabel(category: MarkerCategory, lang: Lang): string {
  return lang === 'en' ? CATEGORY_LABELS[category].en : CATEGORY_LABELS[category].pt;
}

export function mapMarkerLabel(marker: MapMarker, lang: Lang): string {
  return lang === 'en' ? marker.labelEn : marker.labelPt;
}

export function mapMarkerDetail(marker: MapMarker, lang: Lang): string | undefined {
  return lang === 'en' ? marker.detailEn : marker.detailPt;
}

export function mapBandRange(layer: BandLayer, band: Band): string {
  const cuts = MAP_BANDS[layer];
  if (band === 'alto') return `${cuts.alto}–100`;
  if (band === 'medio') return `${cuts.medio}–${cuts.alto - 1}`;
  return `0–${cuts.medio - 1}`;
}

export function theatreDisplayName(id: TheatreId | 'lisboa', lang: Lang): string {
  return id === 'lisboa' ? (lang === 'en' ? 'Lisbon' : 'Lisboa') : journalTheatreName(id, lang);
}

interface SilhouetteShape {
  body: string;
  extra?: string;
  islands?: [number, number][];
}

const SILHOUETTES: Record<TheatreId | 'lisboa', SilhouetteShape> = {
  lisboa: {
    body: 'M6 58 C20 54 30 52 44 54 L44 32 L52 24 L60 32 L60 27 L70 17 L80 27 L80 36 L98 40 L114 58 C90 66 34 66 6 58 Z',
    extra: 'M8 67 C38 73 84 73 112 67',
  },
  angola: {
    body: 'M16 15 L44 12 L60 16 L78 18 L86 12 L96 16 L92 24 L76 28 L68 40 L60 54 L52 64 L44 72 L32 64 L26 50 L18 40 L12 28 Z',
    extra: 'M10 6 L20 6 L20 12 L10 12 Z',
  },
  guine: {
    body: 'M34 16 L50 14 L64 20 L72 32 L68 46 L62 58 L54 70 L42 66 L34 56 L26 44 L20 34 L24 24 Z',
    islands: [
      [13, 27],
      [8, 35],
      [18, 40],
    ],
  },
  mocambique: {
    body: 'M30 12 L46 10 L58 18 L56 30 L64 40 L84 46 L100 56 L104 68 L94 74 L76 70 L62 60 L50 52 L38 46 L26 38 L20 26 Z',
  },
};

interface WashSpec {
  fill: string;
  stroke: string;
  dashed: boolean;
  outlineOnly: boolean;
  pattern: ReactNode;
}

const PATTERNS: Record<'estado-alto' | 'estado-medio' | 'estado-baixo' | 'guerrilha-baixo' | 'guerrilha-medio' | 'guerrilha-alto' | 'apoio-alto' | 'apoio-medio' | 'apoio-baixo' | 'neutral', WashSpec> = {
  'estado-alto': {
    fill: '#c5d8e4',
    stroke: '#1e4b66',
    dashed: false,
    outlineOnly: false,
    pattern: null,
  },
  'estado-medio': {
    fill: '#c5d8e4',
    stroke: '#1e4b66',
    dashed: true,
    outlineOnly: false,
    pattern: <path d="M0 7 L7 0" stroke="#1e4b66" strokeWidth="1.2" />,
  },
  'estado-baixo': {
    fill: '#c5d8e4',
    stroke: '#1e4b66',
    dashed: true,
    outlineOnly: false,
    pattern: (
      <>
        <circle cx="2" cy="2" r="0.9" fill="#1e4b66" />
        <circle cx="6" cy="6" r="0.9" fill="#1e4b66" />
      </>
    ),
  },
  'guerrilha-baixo': {
    fill: 'none',
    stroke: '#7c2d23',
    dashed: false,
    outlineOnly: true,
    pattern: null,
  },
  'guerrilha-medio': {
    fill: '#e3c4b8',
    stroke: '#7c2d23',
    dashed: false,
    outlineOnly: false,
    pattern: <path d="M0 7 L7 0" stroke="#7c2d23" strokeWidth="1.2" />,
  },
  'guerrilha-alto': {
    fill: '#e3c4b8',
    stroke: '#7c2d23',
    dashed: false,
    outlineOnly: false,
    pattern: (
      <>
        <path d="M0 7 L7 0" stroke="#7c2d23" strokeWidth="1.1" />
        <path d="M0 0 L7 7" stroke="#7c2d23" strokeWidth="1.1" />
      </>
    ),
  },
  'apoio-alto': {
    fill: '#c6dccb',
    stroke: '#2c5f45',
    dashed: false,
    outlineOnly: false,
    pattern: null,
  },
  'apoio-medio': {
    fill: '#c6dccb',
    stroke: '#2c5f45',
    dashed: false,
    outlineOnly: false,
    pattern: (
      <>
        <circle cx="2" cy="2" r="1" fill="#2c5f45" />
        <circle cx="6" cy="6" r="1" fill="#2c5f45" />
      </>
    ),
  },
  'apoio-baixo': {
    fill: '#c6dccb',
    stroke: '#2c5f45',
    dashed: false,
    outlineOnly: false,
    pattern: <path d="M0 8 L8 0" stroke="#f7f0e0" strokeWidth="4" />,
  },
  neutral: {
    fill: '#efe4cb',
    stroke: '#6b5f50',
    dashed: true,
    outlineOnly: false,
    pattern: null,
  },
};

function washSpec(layer: MapLayer, band: Band | null, isLisboa: boolean, frontClosed: boolean): WashSpec {
  if (isLisboa || layer === 'decisoes' || band === null) return PATTERNS.neutral;
  if (layer === 'guerrilha' && frontClosed) return PATTERNS.neutral;
  return PATTERNS[`${layer}-${band}` as keyof typeof PATTERNS] ?? PATTERNS.neutral;
}

function SilhouetteSvg({
  theatre,
  layer,
  band,
  isLisboa,
  frontClosed,
}: {
  theatre: TheatreId | 'lisboa';
  layer: MapLayer;
  band: Band | null;
  isLisboa: boolean;
  frontClosed: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const shape = SILHOUETTES[theatre];
  const spec = washSpec(layer, band, isLisboa, frontClosed);
  const patternId = `map-pat-${uid}`;
  const hasPattern = Boolean(spec.pattern);
  return (
    <svg
      className="map-silhouette-svg"
      viewBox="0 0 120 80"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
      data-silhouette={theatre}
    >
      {hasPattern && (
        <defs>
          <pattern id={patternId} width="7" height="7" patternUnits="userSpaceOnUse">
            <rect width="7" height="7" fill={spec.fill} />
            {spec.pattern}
          </pattern>
        </defs>
      )}
      <path
        d={shape.body}
        fill={spec.outlineOnly ? 'none' : hasPattern ? `url(#${patternId})` : spec.fill}
        stroke={spec.stroke}
        strokeWidth={spec.outlineOnly ? 1.8 : 1.4}
        strokeDasharray={spec.dashed ? '4 2' : undefined}
        strokeLinejoin="round"
      />
      {shape.extra && (
        <path
          d={shape.extra}
          fill={theatre === 'angola' ? spec.fill : 'none'}
          stroke={spec.stroke}
          strokeWidth="1.1"
          strokeDasharray={theatre === 'angola' ? undefined : '6 3'}
          strokeLinecap="round"
        />
      )}
      {shape.islands?.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="2" fill={spec.fill === 'none' ? 'none' : spec.fill} stroke={spec.stroke} strokeWidth="1" />
      ))}
    </svg>
  );
}

function MarkerList({
  markers,
  variant,
}: {
  markers: MapMarker[];
  variant: StrategicMapVariant;
}) {
  const { lang, t } = useI18n();
  const ordered = [...markers].sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
  if (ordered.length === 0) {
    return <p className="map-empty">{t('map.noMarkers')}</p>;
  }
  return (
    <ul className="map-marker-list">
      {ordered.map((marker) => {
        const detail = mapMarkerDetail(marker, lang);
        return (
          <li
            className={`map-marker ${marker.tone === 'tenso' ? 'map-marker-tone-tenso' : ''}`}
            key={marker.id}
            data-marker-id={marker.id}
            data-marker-category={marker.category}
          >
            <MapGlyph category={marker.category} size={variant === 'expanded' ? 24 : 20} />
            <span className="map-marker-text">
              <span className="map-marker-label">{mapMarkerLabel(marker, lang)}</span>
              {variant === 'expanded' && detail && <span className="map-marker-detail">{detail}</span>}
            </span>
            {marker.tone === 'tenso' && <span className="map-marker-tone">{t('map.toneTenso')}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function OperationsList({ operations }: { operations: OpSummary[] }) {
  const { lang, t } = useI18n();
  if (operations.length === 0) return null;
  return (
    <>
      <h4 className="map-subhead">{t('map.ops')}</h4>
      <ul className="map-ops">
        {operations.map((op) => {
          const name = lang === 'en' ? op.nameEn : op.namePt;
          const statusLabel = op.status === 'concluida' ? t('map.statusConcluida') : t('map.statusEmCurso');
          const gradeLabel = t(`th.grades.${op.grade}` as I18nKey);
          return (
            <li key={op.opId} className={`map-op ${op.status === 'concluida' ? 'is-done' : ''}`} data-map-op={op.opId}>
              <div className="map-op-head">
                <span className="map-op-name">{name}</span>
                <span className="map-op-status">{statusLabel}</span>
              </div>
              <p className="map-op-meta">
                {t('map.phase')} {op.phaseIndex}/{op.phaseCount} · {gradeLabel}
              </p>
              <div className="map-op-badges">
                {op.exposed && <span className="map-op-badge map-op-badge--exposed">{t('th.exposedShort')}</span>}
                {op.alternateHistory && <span className="map-op-badge map-op-badge--alt">{t('th.alt')}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TheatreCard({
  view,
  layer,
  variant,
}: {
  view: TheatreMapView;
  layer: MapLayer;
  variant: StrategicMapVariant;
}) {
  const { lang, t } = useI18n();
  const name = journalTheatreName(view.id, lang);
  let band: Band | null = null;
  if (layer === 'estado') band = view.presence.band;
  else if (layer === 'guerrilha') band = view.frontOpen ? view.insurgent.band : null;
  else if (layer === 'apoio') band = view.support.band;

  const metric =
    layer === 'estado' ? view.presence : layer === 'guerrilha' ? view.insurgent : layer === 'apoio' ? view.support : null;
  const closedOnGuerrilla = layer === 'guerrilha' && !view.frontOpen;

  return (
    <article
      className="map-card"
      data-map-theatre={view.id}
      data-band={band ?? undefined}
      data-coerced={view.coerced ? 'true' : undefined}
      data-front-open={view.frontOpen ? 'true' : 'false'}
    >
      <div className="map-card-head">
        <h3>{name}</h3>
      </div>
      <div className="map-figure">
        <SilhouetteSvg
          theatre={view.id}
          layer={layer}
          band={band}
          isLisboa={false}
          frontClosed={!view.frontOpen}
        />
        <div className="map-readout">
          <span className="map-readout-layer">{mapLayerLabel(layer, lang)}</span>
          {layer === 'decisoes' ? (
            <span className="map-readout-band">
              <span className="map-swatch map-swatch--decisoes" aria-hidden="true" />
              {view.markers.length}{' '}
              {view.markers.length === 1 ? t('map.markerCountOne') : t('map.markerCountMany')}
            </span>
          ) : closedOnGuerrilla ? (
            <span className="map-readout-closed">{t('map.frontClosed')}</span>
          ) : metric ? (
            <>
              <span className="map-readout-band">
                <span className={`map-swatch map-swatch--${layer}-${metric.band}`} aria-hidden="true" />
                {mapBandLabel(layer as BandLayer, metric.band, lang)}
              </span>
              <strong className="map-readout-value">{metric.value}</strong>
            </>
          ) : null}
        </div>
      </div>
      {!view.frontOpen && !closedOnGuerrilla && (
        <p className="map-front-closed">{t('map.frontClosed')}</p>
      )}
      {view.coerced && (
        <p className="map-coercion" data-testid={`map-coercion-${view.id}`}>
          <span className="coercion-bars" aria-hidden="true" />
          <span>{t('map.coercion')}</span>
        </p>
      )}
      {variant === 'expanded' && <h4 className="map-subhead">{t('map.markers')}</h4>}
      <MarkerList markers={view.markers} variant={variant} />
      <OperationsList operations={view.operations} />
    </article>
  );
}

function LisboaCard({ markers, variant }: { markers: MapMarker[]; variant: StrategicMapVariant }) {
  const { t } = useI18n();
  return (
    <article className="map-card map-card--lisboa" data-map-theatre="lisboa">
      <div className="map-card-head">
        <h3>{t('map.lisboa')}</h3>
        <p className="map-card-sub">{t('map.lisboaSub')}</p>
      </div>
      <div className="map-figure map-figure--lisboa">
        <SilhouetteSvg theatre="lisboa" layer="decisoes" band={null} isLisboa frontClosed={false} />
      </div>
      {variant === 'expanded' && <h4 className="map-subhead">{t('map.markers')}</h4>}
      {markers.length === 0 ? <p className="map-empty">{t('map.noDecisions')}</p> : <MarkerList markers={markers} variant={variant} />}
    </article>
  );
}

function MapLegend({ idPrefix }: { idPrefix: string }) {
  const { lang, t } = useI18n();
  return (
    <section className="map-legend" aria-label={t('map.legend')} data-testid={`${idPrefix}-map-legend`}>
      <h3 className="map-legend-title">{t('map.legend')}</h3>
      <div className="map-legend-grid">
        {BAND_LAYERS.map((layer) => (
          <div className="map-legend-block" key={layer}>
            <h4 className="map-legend-layer">{mapLayerLabel(layer, lang)}</h4>
            <ul className="map-legend-list">
              {BAND_ORDER[layer].map((band) => (
                <li className="map-legend-row" key={band}>
                  <span className={`map-swatch map-swatch--${layer}-${band}`} aria-hidden="true" />
                  <span>{mapBandLabel(layer, band, lang)}</span>
                  <span className="map-legend-range">{mapBandRange(layer, band)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="map-legend-block">
          <h4 className="map-legend-layer">{mapLayerLabel('decisoes', lang)}</h4>
          <ul className="map-legend-cats">
            {CATEGORY_ORDER.map((category) => (
              <li className="map-legend-cat" key={category}>
                <MapGlyph category={category} size={20} />
                <span>{mapCategoryLabel(category, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="map-legend-block">
          <h4 className="map-legend-layer">{t('map.legendCoercion')}</h4>
          <p className="map-legend-coercion">
            <span className="coercion-bars" aria-hidden="true" />
            <span>{t('map.coercion')}</span>
          </p>
        </div>
      </div>
      <p className="map-legend-note">{t('map.legendNote')}</p>
    </section>
  );
}

function TextAlternativeSections({ sections }: { sections: MapTextSection[] }) {
  const { lang } = useI18n();
  return (
    <div className="map-text-alt-body">
      {sections.map((section) => (
        <section key={section.id}>
          <h3>{lang === 'en' ? section.headingEn : section.headingPt}</h3>
          <ol>
            {section.lines.map((line, i) => (
              <li key={i}>{lang === 'en' ? line.en : line.pt}</li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function statusText(model: StrategicMapModel, layer: MapLayer, lang: Lang, t: (key: I18nKey) => string): string {
  const parts = THEATRE_IDS.map((id) => {
    const view = model.theatres[id];
    const name = journalTheatreName(id, lang);
    if (layer === 'estado') {
      return `${name}: ${mapBandLabel('estado', view.presence.band, lang)}, ${view.presence.value}`;
    }
    if (layer === 'guerrilha') {
      return view.frontOpen
        ? `${name}: ${mapBandLabel('guerrilha', view.insurgent.band, lang)}, ${view.insurgent.value}`
        : `${name}: ${t('map.frontClosed')}`;
    }
    if (layer === 'apoio') {
      return `${name}: ${mapBandLabel('apoio', view.support.band, lang)}, ${view.support.value}`;
    }
    return `${name}: ${view.markers.length} ${
      view.markers.length === 1 ? t('map.markerCountOne') : t('map.markerCountMany')
    }`;
  });
  return `${t('map.layerPrefix')}: ${mapLayerLabel(layer, lang)} — ${parts.join(' — ')}`;
}

export interface StrategicMapProps {
  model: StrategicMapModel;
  idPrefix: string;
  variant: StrategicMapVariant;
  initialLayer?: MapLayer;
}

export function StrategicMap({ model, idPrefix, variant, initialLayer = 'estado' }: StrategicMapProps) {
  const { lang, t } = useI18n();
  const [layer, setLayer] = useState<MapLayer>(initialLayer);
  const liveText = statusText(model, layer, lang, t);

  return (
    <div
      className={`strategic-map strategic-map--${variant}`}
      data-testid={`${idPrefix}-strategic-map`}
      data-layer={layer}
    >
      <div className="map-toolbar">
        <div className="map-layers" role="group" aria-label={t('map.layers')}>
          {LAYERS.map((item) => (
            <button
              key={item}
              type="button"
              className="map-layer-btn"
              aria-pressed={layer === item}
              data-testid={`${idPrefix}-map-layer-${item}`}
              onClick={() => setLayer(item)}
            >
              {mapLayerLabel(item, lang)}
            </button>
          ))}
        </div>
        <p
          className="map-live"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-testid={`${idPrefix}-map-status`}
        >
          {liveText}
        </p>
      </div>

      <div className="map-cards">
        <LisboaCard markers={model.lisboa.markers} variant={variant} />
        {THEATRE_IDS.map((id) => (
          <TheatreCard key={id} view={model.theatres[id]} layer={layer} variant={variant} />
        ))}
      </div>

      <MapLegend idPrefix={idPrefix} />
      <p className="map-honesty">{t('map.honesty')}</p>

      {variant === 'expanded' ? (
        <details open className="map-text-alt" data-testid={`${idPrefix}-map-text-alt`}>
          <summary>{t('map.readText')}</summary>
          <TextAlternativeSections sections={model.textAlternative} />
        </details>
      ) : (
        <div className="sr-only" data-testid={`${idPrefix}-map-text-alt`}>
          <TextAlternativeSections sections={model.textAlternative} />
        </div>
      )}
    </div>
  );
}

export interface StrategicMapModalProps {
  model: StrategicMapModel;
  onClose: () => void;
  initialLayer?: MapLayer;
}

export function StrategicMapModal({ model, onClose, initialLayer }: StrategicMapModalProps) {
  const { lang, t } = useI18n();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => titleRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <Modal
      labelledBy="strategic-map-title"
      onClose={onClose}
      testId="strategic-map-modal"
      className="strategic-map-modal"
      backdropClassName="strategic-map-backdrop"
    >
      <header className="strategic-map-modal-head">
        <div>
          <p className="section-eyebrow">{t('map.eyebrow')}</p>
          <h2 ref={titleRef} tabIndex={-1} className="strategic-map-modal-title" id="strategic-map-title">
            {t('map.title')}
          </h2>
        </div>
        <button
          type="button"
          className="btn-ghost-dark strategic-map-close"
          onClick={onClose}
          aria-label={t('map.close')}
          data-testid="strategic-map-close"
        >
          {lang === 'en' ? 'Close ✕' : 'Fechar ✕'}
        </button>
      </header>
      <div className="strategic-map-modal-body">
        <StrategicMap model={model} idPrefix="modal" variant="expanded" initialLayer={initialLayer} />
      </div>
    </Modal>
  );
}

export function MapLauncher({ state, className }: { state: GameState; className?: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const model = useMemo(() => deriveStrategicMap(state), [state]);
  return (
    <>
      <button
        type="button"
        className={`btn-ghost-dark map-launcher ${className ?? ''}`.trim()}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={t('map.launcherAria')}
        data-testid="open-strategic-map"
      >
        {t('map.launcher')}
      </button>
      {open && <StrategicMapModal model={model} onClose={() => setOpen(false)} />}
    </>
  );
}
