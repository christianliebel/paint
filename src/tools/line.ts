import { clearContext } from '../helpers/clear-context';
import { getLineColor } from '../helpers/black-and-white';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import { getStraightEnd } from '../helpers/constrain-drag';
import { fillLine } from '../helpers/fill-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

export class LineTool implements Tool {
  private startPosition: Point = { x: 0, y: 0 };

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    // Measured in Windows 95 Paint: the press wipes the sides of a polygon
    // that Undo or Repeat left, see PolygonTool, also once a Pencil dot has
    // been recorded over them (every scene twice): Undo of the line then
    // gives back the dot without them. Not measured: Esc during the press,
    // which leaves them wiped here.
    drawingContext.history?.wipeLeftPixels();
    const { previewContext, context, element, lineWidth } = drawingContext;
    if (previewContext && context) {
      this.startPosition = { x, y };
      previewContext.fillStyle = context.fillStyle = getLineColor(
        color.stroke.value,
        lineWidth,
        drawingContext,
      );
      dispatchAreaEvent(this.startPosition, { x, y }, element, true);
    }
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    const { previewContext, canvas, element, lineWidth } = drawingContext;
    if (canvas && previewContext) {
      const end = this.getEnd(x, y, drawingContext);
      this.drawLine(end.x, end.y, previewContext, previewContext, lineWidth);
      dispatchAreaEvent(this.startPosition, end, element, true);
    }
  }

  /**
   * Draws the line. Measured in Windows 95 Paint: it is a step also when it
   * changes no pixel, a click and a drag in black over black, with Shift
   * held or not, and also when the button is released outside of the
   * picture, over the grey or the color box: the part of the line inside
   * the picture is drawn, up to the end outside, and no color is picked.
   * Measured in Windows 95 Paint as well (2 of 2 each): the menu bar, the
   * status bar and the tool box. Not measured: outside of the window, a
   * step here as well.
   */
  onPointerUp(x: number, y: number, drawingContext: DrawingContext): boolean {
    const { previewContext, context, canvas, element, lineWidth } =
      drawingContext;
    if (previewContext && context && canvas) {
      const end = this.getEnd(x, y, drawingContext);
      this.drawLine(end.x, end.y, context, previewContext, lineWidth);
    }
    dispatchAreaEndEvent(element);
    return true;
  }

  /**
   * Returns where the line ends for a pointer at the given position.
   * Measured in Windows 95 Paint: while the Shift key is held, the line is
   * kept straight, see getStraightEnd(), and the status bar shows its size.
   */
  private getEnd(x: number, y: number, { shiftKey }: DrawingContext): Point {
    const pointer = { x, y };
    return shiftKey ? getStraightEnd(this.startPosition, pointer) : pointer;
  }

  drawLine(
    x: number,
    y: number,
    targetContext: CanvasRenderingContext2D,
    previewContext: CanvasRenderingContext2D,
    lineWidth: number,
  ): void {
    clearContext(previewContext);
    fillLine(this.startPosition, { x, y }, lineWidth, targetContext);
  }
}
