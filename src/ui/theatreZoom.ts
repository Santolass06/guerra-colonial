export const THEATRE_ZOOM_LEVELS = [100, 125, 150, 175, 200] as const;
export const THEATRE_ZOOM_DEFAULT = 100;
export const THEATRE_ZOOM_MAX = 200;

export function clampTheatreZoom(value: number): number {
  if (!Number.isFinite(value)) return THEATRE_ZOOM_DEFAULT;
  const snapped = Math.round(value / 25) * 25;
  return Math.max(THEATRE_ZOOM_DEFAULT, Math.min(THEATRE_ZOOM_MAX, snapped));
}

export function stepTheatreZoom(current: number, direction: 1 | -1): number {
  const value = clampTheatreZoom(current);
  if (direction > 0) {
    return THEATRE_ZOOM_LEVELS.find((level) => level > value) ?? THEATRE_ZOOM_MAX;
  }
  return [...THEATRE_ZOOM_LEVELS].reverse().find((level) => level < value) ?? THEATRE_ZOOM_DEFAULT;
}

export function atMinTheatreZoom(value: number): boolean {
  return clampTheatreZoom(value) <= THEATRE_ZOOM_DEFAULT;
}

export function atMaxTheatreZoom(value: number): boolean {
  return clampTheatreZoom(value) >= THEATRE_ZOOM_MAX;
}
