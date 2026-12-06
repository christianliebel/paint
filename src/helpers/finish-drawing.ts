import type { DrawingContext } from '../models/drawing-context';

/**
 * Lets the selected tool finish what it is still drawing, for example an open
 * polygon, and records the result as a step that can be undone.
 *
 * Measured in Windows 95 Paint: New, Open, Save, Save As and Print do this as
 * soon as they are chosen, even if their dialog is cancelled afterwards. So do
 * the commands of the Image menu, and so does pasting, from the clipboard or
 * from a file that has been picked. An unfinished shape then becomes part of
 * the picture these commands work on, or is discarded if the tool does not
 * keep unfinished shapes.
 *
 * Send, the commands of the View, Options and Help menus and closing the
 * application leave the shape as it is.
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
