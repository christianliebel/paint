import type { DrawingContext } from '../models/drawing-context';
import {
  type Bar,
  BAR_SIDES,
  type BarPlace,
  FIRST_BAR_PLACES,
  getBarPlaceKey,
} from './floating-bars';
import { getLocalStorage } from './stored-canvas-size';

/**
 * The key under which the application remembers where the bars are and
 * whether they show.
 */
export const BARS_KEY = 'paint.bars';

/**
 * What the application remembers of the bars: whether each shows and where
 * it is, as in the view's state.
 */
export type StoredBars = Pick<
  DrawingContext['view'],
  'toolBox' | 'colorBox' | 'toolBoxPlace' | 'colorBoxPlace'
>;

const BARS: readonly Bar[] = ['toolBox', 'colorBox'];

/**
 * Returns whether the bars show and where they are when the application
 * starts: as they were when it was left, see storeBars(). A bar whose values
 * cannot be read shows at its first place. A kept place that no longer fits
 * the page is shown where the bar can be reached, see getShownBarPlace().
 *
 * Measured in Windows 95 Paint: closed and started again, Paint showed each
 * bar exactly where and as it was, docked at either of its sides with its
 * offset along the edge, or floating at its place, and hidden or shown as
 * before, with the check marks of View > Tool Box and Color Box to match; a
 * hidden bar showed again where it was. Nothing else of a bar is kept: a bar
 * that floated when Paint was closed, docked and dragged off again, floated
 * where that drag put it.
 */
export function getStoredBars(
  storage: Storage | null = getLocalStorage(),
): StoredBars {
  let stored: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(storage?.getItem(BARS_KEY) ?? '');
    if (typeof value === 'object' && value !== null) {
      stored = value as Record<string, unknown>;
    }
  } catch {
    // The storage is not available, or it holds something else.
  }

  const bars: StoredBars = {
    toolBox: true,
    colorBox: true,
    toolBoxPlace: FIRST_BAR_PLACES.toolBox,
    colorBoxPlace: FIRST_BAR_PLACES.colorBox,
  };
  for (const bar of BARS) {
    const shown = stored[bar];
    const place = readBarPlace(bar, stored[getBarPlaceKey(bar)]);
    if (typeof shown === 'boolean' && place) {
      bars[bar] = shown;
      bars[getBarPlaceKey(bar)] = place;
    }
  }
  return bars;
}

/**
 * Remembers whether the bars show and where they are, so that the next
 * visit starts with them so, see getStoredBars(). The application writes
 * it at every change (when Windows 95 Paint writes it was not read: it
 * has it after a restart). Nothing happens if the storage is not
 * available.
 */
export function storeBars(
  { toolBox, colorBox, toolBoxPlace, colorBoxPlace }: StoredBars,
  storage: Storage | null = getLocalStorage(),
): void {
  try {
    storage?.setItem(
      BARS_KEY,
      JSON.stringify({ toolBox, colorBox, toolBoxPlace, colorBoxPlace }),
    );
  } catch {
    // The storage is full or not allowed: the bars are not remembered.
  }
}

/**
 * Shows or hides a bar, which keeps its place, and remembers that for the
 * next visit, see storeBars().
 */
export function setBarShown(
  drawingContext: DrawingContext,
  bar: Bar,
  shown: boolean,
  storage: Storage | null = getLocalStorage(),
): void {
  drawingContext.view[bar] = shown;
  storeBars(drawingContext.view, storage);
}

/**
 * Returns the place of the given bar that a stored value gives: docked at
 * one of the bar's sides with an offset of whole pixels from 0 on, or
 * floating at a place of whole pixels; nothing for any other value.
 */
function readBarPlace(bar: Bar, value: unknown): BarPlace | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  const { docked, side, offset, x, y } = value as Record<string, unknown>;
  const onSide = BAR_SIDES[bar].find((own) => own === side);
  if (docked === true && onSide && isWhole(offset) && offset >= 0) {
    return { docked, side: onSide, offset };
  }
  if (docked === false && isWhole(x) && isWhole(y)) {
    return { docked, x, y };
  }
  return undefined;
}

function isWhole(value: unknown): value is number {
  return Number.isInteger(value);
}
