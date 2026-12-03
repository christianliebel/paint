export function normalizePenPressure(pressure: number): number {
  return Math.max(0.1, Math.min(1, pressure));
}

export function interpolatePenPressure(
  start: number,
  end: number,
  progress: number,
): number {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  return normalizePenPressure(start + (end - start) * clampedProgress);
}

export function getBrushSizeForPressure(
  size: number,
  pressure: number,
): number {
  return Math.max(1, Math.round(size * normalizePenPressure(pressure)));
}
