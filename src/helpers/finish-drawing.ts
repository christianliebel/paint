import type { DrawingContext } from '../models/drawing-context';
import { getCurrentContext } from './current-context';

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
  const tool = current.tool.instance;
  if (tool?.onFinish?.(current)) {
    current.history?.commit(tool.getStepBox?.());
  }
}

/**
 * Returns whether the selected tool keeps what it is still drawing over a
 * file dropped on the application, see Tool.keepsDrawingOnDrop().
 */
export function keepsDrawingOnDrop(drawingContext: DrawingContext): boolean {
  const current = getCurrentContext(drawingContext);
  return current.tool.instance?.keepsDrawingOnDrop?.() ?? false;
}

/**
 * Lets the selected tool end what it has kept over a dropped file that
 * cannot be read, see Tool.onDropUnreadable(), and records the result as a
 * step that can be undone.
 */
export function endDrawingOnUnreadableDrop(
  drawingContext: DrawingContext,
): void {
  const current = getCurrentContext(drawingContext);
  const tool = current.tool.instance;
  if (tool?.onDropUnreadable?.(current)) {
    current.history?.commit(tool.getStepBox?.());
  }
}

/**
 * Lets the selected tool end what it has kept over a dropped file whose
 * question to save has been cancelled or answered Yes, see
 * Tool.onDropAnswer().
 */
export function endDrawingOnDropAnswer(drawingContext: DrawingContext): void {
  const current = getCurrentContext(drawingContext);
  current.tool.instance?.onDropAnswer?.(current);
}

/**
 * Discards what the selected tool is still drawing.
 */
export function cancelDrawing(drawingContext: DrawingContext): void {
  const current = getCurrentContext(drawingContext);
  current.tool.instance?.onCancel?.(current);
}
