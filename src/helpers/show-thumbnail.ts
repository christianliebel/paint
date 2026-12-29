import type { DrawingContext } from '../models/drawing-context';
import { getLocalStorage } from './stored-canvas-size';

/**
 * The key under which the application remembers whether the thumbnail is
 * to show.
 */
export const SHOW_THUMBNAIL_KEY = 'paint.showThumbnail';

/**
 * Returns whether the thumbnail window shows: it is turned on, and the
 * picture is enlarged.
 *
 * Measured in Windows 95 Paint: View > Zoom > Show Thumbnail is grey while
 * the picture shows in its own size, and checked while the window shows.
 */
export function isThumbnailShown({
  magnifierSize,
  view,
}: DrawingContext): boolean {
  return view.thumbnail && magnifierSize !== 1;
}

/**
 * Turns the thumbnail on or off, and remembers that for the next visit.
 *
 * Measured in Windows 95 Paint: closed while the thumbnail showed at 400 %,
 * Paint wrote that it showed; it started at 100 % without it, and the first
 * Ctrl+PgDn showed it at once. Paint writes this when it closes; the
 * application writes it at once, which leaves the same behind.
 */
export function setThumbnailShown(
  drawingContext: DrawingContext,
  shown: boolean,
  storage: Storage | null = getLocalStorage(),
): void {
  drawingContext.view.thumbnail = shown;
  try {
    storage?.setItem(SHOW_THUMBNAIL_KEY, JSON.stringify(shown));
  } catch {
    // The storage is full or not allowed: the setting is not remembered.
  }
}

/**
 * Returns whether the thumbnail was turned on when the application was left,
 * see setThumbnailShown(); with nothing stored, it is on. A stored value
 * that cannot be read counts as off.
 *
 * Measured in Windows 95 Paint, in a fresh installation and after Paint's
 * key in the registry was deleted (two first starts): View > Zoom > Show
 * Thumbnail was grey and checked at 100 %, and the first Large Size showed
 * the thumbnail at once, without the entry being chosen. Closed with its
 * close button, it was stored as off. Not measured: a storage that cannot
 * be read at all, which counts as nothing stored here.
 */
export function getStoredThumbnailShown(
  storage: Storage | null = getLocalStorage(),
): boolean {
  try {
    const stored = storage?.getItem(SHOW_THUMBNAIL_KEY) ?? null;
    return stored === null || stored === 'true';
  } catch {
    return true;
  }
}

/**
 * Turns the thumbnail off when the picture goes back to its own size from
 * an enlarged one.
 *
 * Measured in Windows 95 Paint: Normal Size, View > Zoom > Custom 100 %, a
 * click of the Magnifier at 400 %, the entry 1x of its options box, File >
 * New and File > Open hid it, and it did not show again when the picture
 * was enlarged once more; the entry was unchecked.
 * Not measured: File > New at 100 % with the thumbnail turned on, which can
 * only happen at a first start or after a restart; it stays on here.
 */
export function hideThumbnailAtNormalSize(
  drawingContext: DrawingContext,
  previousSize: number,
  storage: Storage | null = getLocalStorage(),
): void {
  if (
    drawingContext.magnifierSize === 1 &&
    previousSize !== 1 &&
    drawingContext.view.thumbnail
  ) {
    setThumbnailShown(drawingContext, false, storage);
  }
}
