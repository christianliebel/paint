import type { DrawingContext } from '../models/drawing-context';
import type { PixelBlock } from './wide-line';

/**
 * Returns the box of the text.
 */
function getTextBox({ text }: DrawingContext): PixelBlock {
  const { x = 0, y = 0, width = 0, height = 0 } = text;
  return { x, y, width, height };
}

/**
 * Takes the sides of a polygon that Undo left on the screen off it in the
 * box of a text that becomes a step, before the text is drawn, see
 * History.takeLeftPixels().
 *
 * Measured in Windows 95 Paint, with Draw Opaque: over such sides that a
 * step holds, a text makes none of them part of the picture, so that its
 * Undo brings the part in its box back, and the box's place shows without
 * them afterwards; away from them, nothing changes (1 of 1 each). So does a
 * text typed and deleted again before a press next to the box ends it,
 * which is a step that changes nothing that shows (2 of 2 each). Not
 * measured: transparent text there, which takes its box as well here; a
 * text that File > Exit ends, which counts as a step of the whole picture
 * here.
 */
export function takeTextSides(drawingContext: DrawingContext): void {
  drawingContext.history?.takeLeftPixels(getTextBox(drawingContext));
}

/**
 * Records the text that has ended as a step of its box, see
 * History.commit().
 */
export function commitText(drawingContext: DrawingContext): void {
  drawingContext.history?.commit(getTextBox(drawingContext));
}
