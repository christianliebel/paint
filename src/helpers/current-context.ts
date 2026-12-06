import type { DrawingContext } from '../models/drawing-context';

/**
 * Returns the drawing context the canvas works with now.
 *
 * The given context may be out of date: every change replaces the drawing
 * context by a copy, and whatever waits for the user, for a file or for a
 * timer, or was set up when the application started, still holds the copy
 * from before. That copy names the tool and the sizes that were selected back
 * then.
 */
export function getCurrentContext(
  drawingContext: DrawingContext,
): DrawingContext {
  return drawingContext.element?.drawingContext ?? drawingContext;
}
