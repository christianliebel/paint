import { showMessageBox } from './message-box';

/**
 * Largest side of a bitmap. Browsers silently stop rendering canvases that
 * are larger than their own limit; this value works across browsers.
 */
export const MAX_CANVAS_SIDE = 16384;

/**
 * Largest area of a bitmap (8192 x 8192). The main canvas, the preview canvas
 * and every history entry each hold four bytes per pixel, so an image that
 * declares huge dimensions would otherwise exhaust the tab's memory.
 */
export const MAX_CANVAS_PIXELS = 8192 * 8192;

export function isSupportedCanvasSize(width: number, height: number): boolean {
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    width > 0 &&
    height > 0 &&
    width <= MAX_CANVAS_SIDE &&
    height <= MAX_CANVAS_SIDE &&
    width * height <= MAX_CANVAS_PIXELS
  );
}

export async function showCanvasSizeError(): Promise<void> {
  await showMessageBox(
    'There is not enough memory or resources to complete operation.\nClose some programs, and then try again.',
    'warning',
    'Paint',
  );
}
