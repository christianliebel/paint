import { clearContext } from '../helpers/clear-context';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import { drawAreaRectangle } from '../helpers/draw-area-rectangle';
import { updateContext } from '../helpers/update-context';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool } from '../models/tool';

/**
 * Selects a box in the picture.
 *
 * Measured in Windows 95 Paint: both ends of the drag belong to the box, so
 * it is one pixel wider and higher than the distance between them. The end
 * of the drag is held at the edge of the picture, at its first or last
 * column and row. A drag that has no width or no height after that selects
 * nothing.
 *
 * The press lets go of the box that was selected before. So does choosing
 * another tool, showing the picture in another size, Undo, which takes back
 * the last step as well, and every command that makes a tool finish what it
 * is drawing, like Save.
 */
export class SelectTool implements Tool {
  private startPosition: Point = { x: 0, y: 0 };

  onPointerDown(x: number, y: number, drawingContext: DrawingContext): void {
    this.startPosition = { x, y };

    drawingContext.selection = null;
    updateContext(drawingContext.element);
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    const { element, previewContext } = drawingContext;
    const endPosition = this.getEndPosition(x, y, drawingContext);
    drawAreaRectangle(this.startPosition, endPosition, previewContext);
    dispatchAreaEvent(this.startPosition, endPosition, element);
  }

  onPointerUp(x: number, y: number, drawingContext: DrawingContext): void {
    const { element, previewContext } = drawingContext;
    clearContext(previewContext);

    dispatchAreaEndEvent(element);

    const start = this.startPosition;
    const end = this.getEndPosition(x, y, drawingContext);
    if (end.x === start.x || end.y === start.y) {
      return;
    }

    drawingContext.selection = {
      x: Math.min(start.x, end.x),
      y: Math.min(start.y, end.y),
      width: Math.abs(end.x - start.x) + 1,
      height: Math.abs(end.y - start.y) + 1,
    };
    updateContext(element);
  }

  /**
   * Lets go of the selected box. The picture stays as it is.
   */
  onFinish(drawingContext: DrawingContext): boolean {
    this.letGo(drawingContext);
    return false;
  }

  /**
   * Lets go of the selected box. Undo then goes on with the last step.
   */
  onCancel(drawingContext: DrawingContext): boolean {
    this.letGo(drawingContext);
    return false;
  }

  private letGo(drawingContext: DrawingContext): void {
    if (drawingContext.selection) {
      drawingContext.selection = null;
      // The frame goes even if nothing else changes.
      updateContext(drawingContext.element);
    }
  }

  /**
   * Returns the pixel of the picture that is next to the given position.
   */
  private getEndPosition(
    x: number,
    y: number,
    { canvas }: DrawingContext,
  ): Point {
    if (!canvas) {
      return { x, y };
    }

    return {
      x: Math.max(0, Math.min(canvas.width - 1, x)),
      y: Math.max(0, Math.min(canvas.height - 1, y)),
    };
  }
}
