import type { DrawingContext } from '../models/drawing-context';

/**
 * A history whose sides of a polygon left by Undo a press takes off the
 * screen, if any are given, and the calls that wipe them and that make them
 * part of the picture.
 */
export interface SidesHistory {
  history: DrawingContext['history'];
  wipeLeftPixels: jest.Mock;
  keepLeftPixels: jest.Mock;
}

export function createSidesHistory(hasSides = true): SidesHistory {
  const wipeLeftPixels = jest.fn(() => false);
  const keepLeftPixels = jest.fn();
  const history = {
    hideLeftPixels: () => hasSides,
    wipeLeftPixels,
    keepLeftPixels,
    showLeftPixels: jest.fn(),
    markChanged: jest.fn(),
  } as unknown as DrawingContext['history'];
  return { history, wipeLeftPixels, keepLeftPixels };
}
