import { getScrollOffset } from '../helpers/get-scroll-position';
import { updateContext } from '../helpers/update-context';
import { PICTURE_MARGIN } from '../helpers/visible-picture';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { DragCancelCause, ToolColor, Tool } from '../models/tool';

export class PickTool implements Tool {
  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color?: ToolColor,
    screenPosition?: Point,
  ): void {
    this.onPointerMove(x, y, drawingContext, color, screenPosition);
  }

  onPointerMove(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _?: ToolColor,
    screenPosition?: Point,
  ): void {
    if (drawingContext.context) {
      drawingContext.previewColor = this.pickColor(
        x,
        y,
        drawingContext,
        screenPosition,
      );
      updateContext(drawingContext.element);
    }
  }

  onPointerUp(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
    screenPosition?: Point,
  ): void {
    if (drawingContext.context) {
      drawingContext.previewColor = null;
      drawingContext.colors[color.stroke.key] = this.pickColor(
        x,
        y,
        drawingContext,
        screenPosition,
      );
      if (drawingContext.previousEditingTool) {
        drawingContext.tool = drawingContext.previousEditingTool;
      }
      updateContext(drawingContext.element);
    }
  }

  /**
   * Esc or the other mouse button while the button is held: nothing is
   * picked, the tool before is chosen again, and the last step is lost, see
   * History.loseLastStep(). Another tool that is chosen meanwhile cancels
   * the press as well, and stays chosen.
   *
   * Measured in Windows 95 Paint: at the Esc, at the press of the other
   * button and when another window becomes active, the tool before is
   * chosen, and the release picks nothing (another window: 2 of 2).
   *
   * The application's own rule: a press taken away by a second finger only
   * ends; Pick Color stays chosen, and no step is lost.
   */
  onDragCancel(
    drawingContext: DrawingContext,
    _?: DragCancelCause,
    isTakenAway = false,
  ): boolean {
    if (isTakenAway) {
      return this.onCancel(drawingContext);
    }
    this.onCancel(drawingContext);
    if (drawingContext.tool.instance === this) {
      drawingContext.history?.loseLastStep();
      drawingContext.tool = drawingContext.previousEditingTool;
      updateContext(drawingContext.element);
    }
    return true;
  }

  /**
   * No longer shows the color under the pointer when the press is cancelled.
   * Returns false, because Undo goes on to take back the last step.
   */
  onCancel(drawingContext: DrawingContext): boolean {
    if (drawingContext.previewColor !== null) {
      drawingContext.previewColor = null;
      updateContext(drawingContext.element);
    }
    return false;
  }

  /**
   * Returns the colour of the pixel under the pointer.
   *
   * Measured in Windows 95 Paint: pressed in the picture and released
   * outside the part of it that shows, Pick Color makes the primary colour
   * white, whatever the secondary colour is: released over the tool box,
   * over the colour box and over the vertical scroll bar, where a part of
   * a larger picture lay hidden (5 readings); also over the grey beside a
   * smaller picture, the menu bar, the tool box and the task bar outside
   * the window (2 of 2 each). The right button released over the tool box
   * or the grey makes the secondary colour white and leaves the primary
   * one (2 of 2 each). While the pointer is outside with the button held,
   * the options box shows white, and back over the picture the colour
   * there again. Not measured: a floating tool box or colour box over the
   * picture, which gives the pixel under it here; an enlarged picture,
   * where the pointer's own place in the view decides here, also on a
   * pixel that the edge of the view cuts. Without the pointer's place,
   * the pixel's upper left corner counts.
   */
  pickColor(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition?: Point,
  ): string {
    const { context, magnifierSize } = drawingContext;
    const pointer = screenPosition ?? {
      x: x * magnifierSize,
      y: y * magnifierSize,
    };
    if (!context || !isShown(x, y, pointer, drawingContext)) {
      return 'rgb(255 255 255)';
    }
    const [r, g, b] = context.getImageData(x, y, 1, 1).data;
    return `rgb(${r} ${g} ${b})`;
  }
}

/**
 * Returns whether the pointer is over the part of the picture that the
 * window shows: over the pixel x, y of the picture, and in the area of the
 * view, not over a scroll bar. The pointer is given in pixels of the screen
 * from the upper left corner of the picture. A drawing context without a
 * view shows the whole picture.
 */
function isShown(
  x: number,
  y: number,
  pointer: Point,
  drawingContext: DrawingContext,
): boolean {
  const { canvas, element } = drawingContext;
  const view = element?.viewSize;
  if (!canvas || !view) {
    return true;
  }

  const scrolled = getScrollOffset(drawingContext);
  const left = pointer.x + PICTURE_MARGIN - scrolled.x;
  const top = pointer.y + PICTURE_MARGIN - scrolled.y;
  return (
    x >= 0 &&
    x < canvas.width &&
    y >= 0 &&
    y < canvas.height &&
    left >= 0 &&
    left < view.width &&
    top >= 0 &&
    top < view.height
  );
}
