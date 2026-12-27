import type { Box } from '../models/selection';

/**
 * Returns the pixels, as "column,row", that the given strokes of an outline
 * cover an odd number of times: those that can show, as every stroke
 * inverts what lies under it.
 */
export function getCoveredOnce(strokes: Box[]): string[] {
  const counts = new Map<string, number>();
  strokes.forEach(({ x, y, width, height }) => {
    for (let row = y; row < y + height; row++) {
      for (let column = x; column < x + width; column++) {
        const key = `${column},${row}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  });
  return [...counts].filter(([, count]) => count % 2).map(([key]) => key);
}
