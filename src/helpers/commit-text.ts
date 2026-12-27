import type { DrawingContext } from '../models/drawing-context';

/**
 * Records the text that has been drawn into the picture as a step of its
 * box, see History.commit().
 *
 * Measured in Windows 95 Paint, with Draw Opaque (1 of 1 each): over the
 * sides of a polygon that Undo left on the screen, the text makes only the
 * part of them in its box part of the picture, so that its Undo brings
 * that part back; the others stay on the screen only, as for a text away
 * from them. Not measured: transparent text there, which takes its box as
 * well here.
 */
export function commitText({ history, text }: DrawingContext): void {
  const { x = 0, y = 0, width = 0, height = 0 } = text;
  history?.commit({ x, y, width, height });
}
