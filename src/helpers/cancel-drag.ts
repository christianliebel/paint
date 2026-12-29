import type { DrawingContext } from '../models/drawing-context';
import type { DragCancelCause, Tool } from '../models/tool';
import { clearContext } from './clear-context';

/**
 * Takes back the drag of the given tool while a mouse button is held.
 *
 * Measured in Windows 95 Paint: the other mouse button and the Esc key take
 * back everything that has happened since the button went down. A tool that
 * takes a drag back in its own way says so, see Tool.onDragCancel(), and
 * learns which of the two has cancelled it, and whether a second finger has
 * taken the drag away, see Tool.onDragCancel(). Otherwise the tool discards what
 * it was doing, and the picture goes back to its last step.
 */
export function cancelDrag(
  tool: Tool | undefined,
  drawingContext: DrawingContext,
  cause: DragCancelCause,
  isTakenAway = false,
): void {
  if (tool?.onDragCancel?.(drawingContext, cause, isTakenAway)) {
    return;
  }

  tool?.onCancel?.(drawingContext);
  clearContext(drawingContext.previewContext);
  drawingContext.history?.revert();
}
