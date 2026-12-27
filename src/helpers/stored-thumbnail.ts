import type { DrawingContext } from '../models/drawing-context';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { getLocalStorage } from './stored-canvas-size';
import { THUMBNAIL_MIN_SIZE } from './thumbnail';

/**
 * The key under which the application remembers where the thumbnail window
 * is, next to whether it shows, see SHOW_THUMBNAIL_KEY.
 */
export const THUMBNAIL_WINDOW_KEY = 'paint.thumbnailWindow';

/**
 * What the application remembers of the thumbnail window: where it floats
 * and how large it is there, and whether it is docked and how large it is
 * docked, as in the view's state.
 */
export type StoredThumbnail = Pick<
  DrawingContext['view'],
  'thumbnailWindow' | 'thumbnailDock'
>;

/**
 * Returns where the thumbnail window is when the application starts: as it
 * was when it was left, see storeThumbnail(). A value that cannot be read
 * is left out: the window then shows at its first place, floating.
 *
 * Measured in Windows 95 Paint: closed with the thumbnail docked, Paint
 * wrote that it was docked and the size kept for the docked window, see
 * getKeptDockedThumbnailSize(), and after the start the window showed
 * docked at the main view's upper left corner, not where it had been
 * docked, made from that size, see getDockedThumbnailSize(): also with a
 * view too small for it, and with values written by hand; closed with it
 * floating, it showed floating at the place and in the size written.
 *
 * Not built: Windows 95 Paint writes as the floating place the place after
 * the first move of the last drag of the title that did not dock the
 * window (or where the window was made, without such a drag), and after a
 * drag of the frame as the last change a size 12 by 28 pixels smaller than
 * the window, and while it is docked as the floating size the docked size
 * 12 by 28 pixels smaller; here the place and the size the floating window
 * had. A docked window floats in its docked size with the title bar when
 * it is taken off, so the floating size kept for it is not seen.
 */
export function getStoredThumbnail(
  storage: Storage | null = getLocalStorage(),
): StoredThumbnail {
  let stored: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(
      storage?.getItem(THUMBNAIL_WINDOW_KEY) ?? '',
    );
    if (typeof value === 'object' && value !== null) {
      stored = value as Record<string, unknown>;
    }
  } catch {
    // The storage is not available, or it holds something else.
  }

  const thumbnailWindow = readBox(stored.window);
  // Measured in Windows 95 Paint: a docked size of 40 by 40 pixels written
  // by hand showed as 72 by 72, see getDockedThumbnailSize(), which raises
  // a smaller size when the window is made.
  const docked = readSize(stored.docked, { width: 0, height: 0 });
  return {
    ...(thumbnailWindow && { thumbnailWindow }),
    ...(docked && {
      thumbnailDock: {
        offset: { x: 0, y: 0 },
        size: docked,
        kept: docked,
        made: false,
      },
    }),
  };
}

/**
 * Remembers where the thumbnail window is, so that the next visit starts
 * with it there, see getStoredThumbnail(). The application writes it at
 * every change; Windows 95 Paint writes it when it closes. Nothing happens
 * if the storage is not available.
 *
 * Measured in Windows 95 Paint: docked, hidden and closed, the window came
 * back docked at the next Show Thumbnail; docked, taken off and closed, it
 * came back floating where it had been taken off to.
 */
export function storeThumbnail(
  { thumbnailWindow, thumbnailDock }: StoredThumbnail,
  storage: Storage | null = getLocalStorage(),
): void {
  try {
    storage?.setItem(
      THUMBNAIL_WINDOW_KEY,
      JSON.stringify({
        window: thumbnailWindow,
        docked: thumbnailDock?.kept,
      }),
    );
  } catch {
    // The storage is full or not allowed: the window is not remembered.
  }
}

/**
 * Returns the window's box that a stored value gives: a place of finite
 * numbers and a size of at least THUMBNAIL_MIN_SIZE; nothing for any other
 * value.
 */
function readBox(value: unknown): Box | undefined {
  const size = readSize(value, THUMBNAIL_MIN_SIZE);
  if (!size) {
    return undefined;
  }
  const { x, y } = value as Record<string, unknown>;
  return isFiniteNumber(x) && isFiniteNumber(y) ? { x, y, ...size } : undefined;
}

/**
 * Returns the size that a stored value gives, if it is of finite numbers
 * above zero and at least the given smallest size; nothing for any other
 * value.
 */
function readSize(value: unknown, min: Size): Size | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const { width, height } = value as Record<string, unknown>;
  return isFiniteNumber(width) &&
    isFiniteNumber(height) &&
    width > 0 &&
    height > 0 &&
    width >= min.width &&
    height >= min.height
    ? { width, height }
    : undefined;
}

function isFiniteNumber(value: unknown): value is number {
  return Number.isFinite(value);
}
