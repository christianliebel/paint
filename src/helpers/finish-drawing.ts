import type { DrawingContext } from '../models/drawing-context';

/**
 * Lets the selected tool finish what it is still drawing, for example an open
 * polygon, and records the result as a step that can be undone.
 *
 * Windows 95 Paint does this before the commands of its File and Image menus
 * read, change or replace the picture, so that an unfinished shape becomes
 * part of the picture they work on. The commands of the other menus leave the
 * shape as it is, and so does closing the application.
 */
export function finishDrawing(drawingContext: DrawingContext): void {
  if (drawingContext.tool.instance?.onFinish?.(drawingContext)) {
    drawingContext.history?.commit();
  }
}

/**
 * Discards what the selected tool is still drawing.
 */
export function cancelDrawing(drawingContext: DrawingContext): void {
  drawingContext.tool.instance?.onCancel?.(drawingContext);
}

/**
 * Returns whether the selected tool is in the middle of a shape, which is not
 * part of the picture yet.
 */
export function isDrawing(drawingContext: DrawingContext): boolean {
  return drawingContext.tool.instance?.isDrawing?.() ?? false;
}
