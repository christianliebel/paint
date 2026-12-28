import { getPointsBox } from '../helpers/points-box';
import { getLineColor } from '../helpers/black-and-white';
import { clearContext } from '../helpers/clear-context';
import { getStraightEnd } from '../helpers/constrain-drag';
import { getCurve } from '../helpers/curve';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

/**
 * How many points the releases of the pointer set: the end of the line and
 * the two bends.
 */
const POINTS_TO_SET = 3;

/**
 * Draws a curve like the Curve tool of Windows 95 Paint.
 *
 * A drag draws a straight line. The next click, or the end of the next drag,
 * bends the line towards the pointer. One more click or drag bends it a second
 * time; only then the curve becomes part of the picture. Each of the three
 * steps may be made with either mouse button, and the curve takes the color of
 * the button that was pressed last. A click without a drag starts a curve as
 * well, one that begins and ends in the same place.
 *
 * During every drag, the status bar shows where the line began and the size of
 * the box between that point and the pointer. It keeps the size until the
 * curve is finished.
 *
 * A curve that lacks a bend never becomes part of the picture: it is discarded
 * when another tool is chosen and before the picture is saved, changed or
 * replaced. Undo and Repeat discard it too and then take their step as usual.
 * So the tool does not report an unfinished curve as a shape that is being
 * drawn, which would count as a change of the picture.
 */
export class CurveTool implements Tool {
  /**
   * Where the line begins, while a curve is being drawn.
   */
  private start?: Point;
  /**
   * The points set so far: the end of the line, then the first bend.
   */
  private points: Point[] = [];
  private color?: ToolColor;
  /**
   * Whether the pointer is down to set the next point.
   */
  private isSettingPoint = false;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    // Measured in Windows 95 Paint: the press takes the sides of a polygon
    // that Undo or Repeat left out of the picture, see PolygonTool, but
    // not for good until the curve is finished, see end(), also once a
    // Pencil dot has been recorded over them (every scene twice).
    drawingContext.history?.hideLeftPixels();
    this.color = color;
    this.isSettingPoint = true;
    this.start ??= { x, y };
    this.drawPreview(drawingContext, this.getPoint(x, y, drawingContext));
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    if (this.isSettingPoint) {
      this.drawPreview(drawingContext, this.getPoint(x, y, drawingContext));
    }
  }

  /**
   * Sets the end of the line or a bend. Returns whether a step is to be
   * recorded, which is only the case for the second bend.
   */
  onPointerUp(x: number, y: number, drawingContext: DrawingContext): boolean {
    if (!this.isSettingPoint) {
      return false;
    }

    this.isSettingPoint = false;
    const point = this.getPoint(x, y, drawingContext);
    this.points.push(point);
    if (this.points.length < POINTS_TO_SET) {
      // The last move of a drag may not have arrived, so the release reports
      // the size as well.
      this.drawPreview(drawingContext, point);
      return false;
    }

    const { start, points, color } = this;
    this.end(drawingContext, true);
    const { context, lineWidth } = drawingContext;
    if (!context || !start || !color) {
      return false;
    }

    context.fillStyle = getLineColor(
      color.stroke.value,
      lineWidth,
      drawingContext,
    );
    fillCurve(context, start, points, lineWidth);
    // Measured in Windows 95: a finished curve is a step of its own even if
    // it draws nothing, like three clicks on one pixel. Undo takes it back,
    // and a step that was undone before cannot be repeated after it.
    return true;
  }

  /**
   * Discards an unfinished curve: Windows 95 Paint does not draw a curve that
   * lacks a bend.
   */
  onFinish(drawingContext: DrawingContext): boolean {
    this.end(drawingContext);
    return false;
  }

  /**
   * Discards an unfinished curve. Returns false, because Undo goes on to take
   * back the last step.
   */
  onCancel(drawingContext: DrawingContext): boolean {
    this.end(drawingContext);
    return false;
  }

  /**
   * Returns the point that a pointer at the given position sets. Measured in
   * Windows 95 Paint: while the Shift key is held, the line that is dragged
   * first is kept straight, see getStraightEnd(). The bends are set where the
   * pointer is, whether the key is held or not.
   */
  private getPoint(x: number, y: number, { shiftKey }: DrawingContext): Point {
    const pointer = { x, y };
    return shiftKey && this.start && this.points.length === 0
      ? getStraightEnd(this.start, pointer)
      : pointer;
  }

  /**
   * Shows the curve as far as it is set. While the next point is being set,
   * the pointer stands in for it. The status bar shows the box between the
   * start of the line and the pointer.
   */
  private drawPreview(drawingContext: DrawingContext, pointer: Point): void {
    const { previewContext, element, lineWidth } = drawingContext;
    const { start, color } = this;
    if (!previewContext || !start || !color) {
      return;
    }

    dispatchAreaEvent(start, pointer, element, true);

    clearContext(previewContext);
    previewContext.fillStyle = getLineColor(
      color.stroke.value,
      lineWidth,
      drawingContext,
    );
    fillCurve(
      previewContext,
      start,
      this.isSettingPoint ? [...this.points, pointer] : this.points,
      lineWidth,
    );
  }

  /**
   * Forgets the curve: its points, its preview and its size in the status
   * bar. Measured in Windows 95 Paint (every scene twice):
   * the sides of a polygon left by Undo that the curve's press took out of
   * the picture come back at once when the curve is dropped, by Esc, by the
   * other button, by another tool or by the Undo that drops it, and none of
   * these is a step. Once the curve is finished, they are gone for good:
   * the Undo of a curve away from them does not bring them back. See
   * History.hideLeftPixels(). Measured in Windows 95 Paint, once a Pencil
   * dot has been recorded over them (1 of 1 each): the Undo of a curve
   * from (240, 80) to (260, 120) with bends at (230, 105) and (265, 95)
   * across a side gives back x 229 to 266 of it, the box of its points one
   * pixel wider on every side, see getPointsBox(), and that part stays
   * through the Undo of the steps before. A dropped curve makes them part
   * of the picture, as a cancelled Rectangle does, see
   * ShapeTool.onCancel(): measured once a dot has been recorded over them,
   * for a first line cancelled by Esc (1 of 1) and for a curve with its
   * first line dropped by another tool (2 of 2). A right click after the
   * first line sets the first bend in the secondary color, and the sides
   * stay off the screen (2 of 2). Not measured: a curve that the Undo
   * drops, and one dropped before a step holds the sides; they become part
   * of the picture here as well.
   */
  private end(drawingContext: DrawingContext, isFinished = false): void {
    if (isFinished && this.start) {
      drawingContext.history?.wipeLeftPixels(
        getPointsBox([this.start, ...this.points]),
      );
    } else if (isFinished) {
      drawingContext.history?.wipeLeftPixels();
    } else {
      drawingContext.history?.keepLeftPixels();
    }
    const { previewContext, element } = drawingContext;
    const hadCurve = this.start !== undefined;
    this.start = undefined;
    this.points = [];
    this.color = undefined;
    this.isSettingPoint = false;
    clearContext(previewContext);
    if (hadCurve) {
      dispatchAreaEndEvent(element);
    }
  }
}

/**
 * Paints the curve from the given start through the points set after it: the
 * end of the line and the bends.
 */
function fillCurve(
  context: CanvasRenderingContext2D,
  start: Point,
  [end, ...bends]: Point[],
  lineWidth: number,
): void {
  for (const block of getCurve(start, end, bends, lineWidth)) {
    context.fillRect(block.x, block.y, block.width, block.height);
  }
}
