import { clearContext } from '../helpers/clear-context';
import { getLineColor } from '../helpers/black-and-white';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import { getStraightEnd } from '../helpers/constrain-drag';
import { fillLine } from '../helpers/fill-line';
import { getPointsBox } from '../helpers/points-box';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

export class LineTool implements Tool {
  private startPosition: Point = { x: 0, y: 0 };
  /**
   * Whether the press has taken the sides of a polygon that Undo or Repeat
   * left off the screen, see onPointerDown().
   */
  private hasHiddenSides = false;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    // Measured in Windows 95 Paint: the press wipes the sides of a polygon
    // that Undo or Repeat left, see PolygonTool, also once a Pencil dot has
    // been recorded over them (every scene twice): Undo of a line away from
    // them then gives back the dot without them; that of a line across them
    // gives back the part in its box, see wipeHiddenSides(). Choosing the
    // tool and a color before leaves all of them on the screen (2 of 2).
    this.hasHiddenSides = drawingContext.history?.hideLeftPixels() ?? false;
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
    const end = this.getEnd(x, y, drawingContext);
    this.wipeHiddenSides(drawingContext, end);
    if (previewContext && context && canvas) {
      this.drawLine(end.x, end.y, context, previewContext, lineWidth);
    }
    dispatchAreaEndEvent(element);
    return true;
  }

  /**
   * Discards the line. Returns false: Undo takes back the last step as
   * well. Measured in Windows 95 Paint, over sides that a step holds: Esc
   * (2 of 2) and the other button (1 of 1) while the button is held bring
   * back the sides that the press took off the screen and make them part
   * of the picture, as for the Rectangle, see ShapeTool.onCancel(). Not
   * measured: sides that no step holds, which do the same here.
   */
  onCancel({ history }: DrawingContext): boolean {
    if (this.hasHiddenSides) {
      this.hasHiddenSides = false;
      history?.keepLeftPixels();
    }
    return false;
  }

  /**
   * Takes the sides that the press took off the screen off it for good, see
   * History.wipeLeftPixels().
   *
   * Measured in Windows 95 Paint, once a Pencil dot has been recorded over
   * them: the Undo of a line from (240, 80) to (260, 120) across a side
   * gives back x 239 to 261 of it, the box of the line's points as many
   * pixels wider on every side as the line is wide, and that part stays
   * through the Undo of the steps before (2 of 2). At width 3 the Undo of
   * a line from (250, 90) down to (250, 110) gives back x 247 to 253, and a
   * press of the Polygon tool afterwards keeps them (2 of 2); one far from
   * the sides gives back none (2 of 2). Not measured: the other widths.
   */
  private wipeHiddenSides(
    { history, lineWidth }: DrawingContext,
    end: Point,
  ): void {
    if (this.hasHiddenSides) {
      this.hasHiddenSides = false;
      history?.wipeLeftPixels(
        getPointsBox([this.startPosition, end], lineWidth),
      );
    }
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
