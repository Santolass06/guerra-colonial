export const FONT_SCALE_MIN = 0.9;
export const FONT_SCALE_MAX = 2;
export const FONT_SCALE_DEFAULT = 1;

/** Text-size ladder includes 100% and 200%; every stored value is clamped to the same bounds. */
export const FONT_SCALES = [0.9, 1, 1.15, 1.32, 1.5, 1.75, 2] as const;

export function clampFontScale(value: number): number {
  if (!Number.isFinite(value)) return FONT_SCALE_DEFAULT;
  return Math.max(FONT_SCALE_MIN, Math.min(FONT_SCALE_MAX, Math.round(value * 100) / 100));
}

export function stepFontScale(current: number, direction: 1 | -1): number {
  const value = clampFontScale(current);
  if (direction > 0) {
    return FONT_SCALES.find((step) => step > value + 0.001) ?? FONT_SCALE_MAX;
  }
  return [...FONT_SCALES].reverse().find((step) => step < value - 0.001) ?? FONT_SCALE_MIN;
}

export function atMinFontScale(value: number): boolean {
  return clampFontScale(value) <= FONT_SCALE_MIN + 0.001;
}

export function atMaxFontScale(value: number): boolean {
  return clampFontScale(value) >= FONT_SCALE_MAX - 0.001;
}
