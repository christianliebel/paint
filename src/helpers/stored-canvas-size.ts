import type { Size } from '../models/size';
import { isSupportedCanvasSize } from './canvas-size';

/**
 * The key under which the size of the picture is remembered.
 */
export const CANVAS_SIZE_KEY = 'paint.canvasSize';

/**
 * Returns the size a new picture starts with when the application starts:
 * the size the user last gave the picture, by its handles or by Image >
 * Attributes, or the given size if none was remembered. A value that cannot
 * be read or that is no supported size counts as none.
 */
export function getStoredCanvasSize(
  fallback: Size,
  storage: Storage | null = getLocalStorage(),
): Size {
  try {
    const value: unknown = JSON.parse(storage?.getItem(CANVAS_SIZE_KEY) ?? '');
    if (isSize(value) && isSupportedCanvasSize(value.width, value.height)) {
      return { width: value.width, height: value.height };
    }
  } catch {
    // The storage is not available, or it holds something else.
  }
  return fallback;
}

/**
 * Remembers the size the user has given the picture, so that the next visit
 * starts with it. Nothing happens if the storage is not available.
 */
export function storeCanvasSize(
  { width, height }: Size,
  storage: Storage | null = getLocalStorage(),
): void {
  try {
    storage?.setItem(CANVAS_SIZE_KEY, JSON.stringify({ width, height }));
  } catch {
    // The storage is full or not allowed: the size is not remembered.
  }
}

/**
 * Returns the local storage of the browser. Reading it throws if the browser
 * does not allow the page to store anything.
 */
function getLocalStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function isSize(value: unknown): value is Size {
  return (
    typeof value === 'object' &&
    value !== null &&
    'width' in value &&
    'height' in value &&
    typeof value.width === 'number' &&
    typeof value.height === 'number'
  );
}
