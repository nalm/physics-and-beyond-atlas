export type ScaleMode = "adaptive" | "uniform";

export const MIN_YEAR = 1900;
export const MAX_YEAR = 1975;
export const TOP_PADDING = 36;
export const BOTTOM_PADDING = 64;

/**
 * Adaptive vertical spacing per year so the golden age (1919-1932) and
 * exile/war years (1933-1945) have generous room for trajectories & events,
 * while 1900-1918 and 1966-1975 remain compact and scannable.
 */
export function getYearStep(year: number, mode: ScaleMode): number {
  if (mode === "uniform") return 34;
  if (year < 1919) return 18;
  if (year < 1933) return 46;
  if (year < 1946) return 46;
  if (year < 1966) return 32;
  return 22;
}

export function getYearY(year: number, mode: ScaleMode): number {
  const clamped = Math.max(MIN_YEAR, Math.min(MAX_YEAR, year));
  const whole = Math.floor(clamped);
  const frac = clamped - whole;
  let y = TOP_PADDING;
  for (let yr = MIN_YEAR; yr < whole; yr++) {
    y += getYearStep(yr, mode);
  }
  if (frac > 0) {
    y += frac * getYearStep(whole, mode);
  }
  return y;
}

export function getTotalCanvasHeight(mode: ScaleMode): number {
  return getYearY(MAX_YEAR, mode) + BOTTOM_PADDING;
}

export function getAxisTickYears(mode: ScaleMode): number[] {
  const ticks: number[] = [];
  for (let y = MIN_YEAR; y <= MAX_YEAR; y++) {
    if (mode === "uniform") {
      if (y % 2 === 0 || y === 1900 || y === 1925 || y === 1927 || y === 1933 || y === 1945 || y === 1975) {
        ticks.push(y);
      }
    } else {
      if (y < 1919) {
        if (y === 1900 || y === 1905 || y === 1910 || y === 1913 || y === 1916) ticks.push(y);
      } else if (y <= 1946) {
        ticks.push(y);
      } else if (y <= 1966) {
        if (y % 2 === 0 || y === 1957 || y === 1965) ticks.push(y);
      } else {
        if (y === 1968 || y === 1970 || y === 1972 || y === 1975) ticks.push(y);
      }
    }
  }
  return ticks;
}
