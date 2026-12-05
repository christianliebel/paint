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
  const current = getCurrentContext(drawingContext);
  if (current.tool.instance?.onFinish?.(current)) {
    current.history?.commit();
  }
}

/**
 * Discards what the selected tool is still drawing.
 */
export function cancelDrawing(drawingContext: DrawingContext): void {
  const current = getCurrentContext(drawingContext);
  current.tool.instance?.onCancel?.(current);
}

/**
 * Returns whether the selected tool is in the middle of a shape, which is not
 * part of the picture yet.
 */
export function isDrawing(drawingContext: DrawingContext): boolean {
  return (
    getCurrentContext(drawingContext).tool.instance?.isDrawing?.() ?? false
  );
}

/**
 * Returns the drawing context the canvas works with now.
 *
 * The given context may be out of date: every change replaces the drawing
 * context by a copy, and a command that waits for the user or for a file, or
 * that was set up when the application started, still holds the copy from
 * before. That copy names the tool that was selected back then, which is not
 * the one that is drawing now.
 */
function getCurrentContext(drawingContext: DrawingContext): DrawingContext {
  return drawingContext.element?.drawingContext ?? drawingContext;
}
