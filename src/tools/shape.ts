import { clearContext } from '../helpers/clear-context';
import { getSquareEnd } from '../helpers/constrain-drag';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

/**
 * The box of a drag: its top-left pixel and its size.
 */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * A tool that draws a shape into the box of a drag. During the drag, it shows
 * a preview of the shape and reports the start and the size of the drag to
 * the status bar.
 */
export abstract class ShapeTool implements Tool {
  private startPosition: Point = { x: 0, y: 0 };
  /**
   * Whether the press has taken the sides of a polygon that Undo or Repeat
   * left off the screen, see onPointerDown().
   */
  private hasHiddenSides = false;

  onPointerDown(
    x: number,
    y: number,
    { element, history }: DrawingContext,
  ): void {
    // Measured in Windows 95 Paint: the press wipes the sides of a polygon
    // that Undo or Repeat left, see PolygonTool, also a click that draws
    // nothing and is no step. Measured with all three shapes: also once a
    // Pencil dot has been recorded over them (2 of 2 each), and the Undo of
    // a shape away from them does not bring them back; but the Undo of a
    // shape across them gives back the part in its box, see
    // wipeHiddenSides().
    this.hasHiddenSides = history?.hideLeftPixels() ?? false;
    this.startPosition = { x, y };
    dispatchAreaEvent(this.startPosition, { x, y }, element, true);
  }

  onPointerMove(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    const { canvas, element, previewContext } = drawingContext;
    const end = this.getEnd(x, y, drawingContext);
    if (canvas && previewContext) {
      this.draw(end, drawingContext, color, previewContext);
    }
    dispatchAreaEvent(this.startPosition, end, element, true);
  }

  /**
   * Draws the shape and returns whether that is a step, see getStep().
   */
  onPointerUp(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): boolean {
    const { canvas, context, element } = drawingContext;
    const end = this.getEnd(x, y, drawingContext);
    this.wipeHiddenSides(drawingContext, this.getBox(end));
    if (canvas && context) {
      this.draw(end, drawingContext, color, context);
    }
    dispatchAreaEndEvent(element);
    return this.getStep(end, drawingContext);
  }

  /**
   * Discards the drag. Returns false: Undo takes back the last step as
   * well.
   *
   * Measured in Windows 95 Paint with the Rectangle, over sides that a
   * step holds: Esc while the button is held (2 of 2) and the other button
   * (1 of 1) bring back the sides that the press took off the screen and
   * make all of them part of the picture, and neither is a step; so does
   * Esc with the Ellipse (1 of 1) and the Rounded Rectangle (2 of 2), and
   * the sides stay through Undo, Undo and Repeat after it (2 of 2). Repeat
   * after a cancelled Rectangle, right after it or after an Undo, brings
   * back only what was undone, and the sides stay as part of the picture
   * (2 of 2 each, four scenes). Not measured: sides that no step holds,
   * which do the same here.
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
   * them: the Undo of an Ellipse or a Rounded Rectangle (2 of 2 each)
   * drawn from (240, 80) by (20, 40) across a side gives back x 240 to 259
   * of it, the part in the box of the shape, and that part stays through
   * the Undo of the steps before and Repeat. So does a Rectangle with the
   * outline five pixels wide, and one filled only (1 of 1 each), and an
   * Ellipse filled only (1 of 1): the box is the one between the corners of
   * the drag, not widened by the line; the same for a Rectangle with the
   * outline one pixel wide, one with the fill style of outline and fill,
   * and an Ellipse with the outline five pixels wide (1 of 1 each).
   */
  private wipeHiddenSides({ history }: DrawingContext, box: Box): void {
    if (this.hasHiddenSides) {
      this.hasHiddenSides = false;
      history?.wipeLeftPixels({
        x: box.left,
        y: box.top,
        width: box.width,
        height: box.height,
      });
    }
  }

  /**
   * Returns whether the shape that ends at the given point is a step. For a
   * shape that is none, it marks the picture as changed.
   *
   * Measured in Windows 95 Paint, with the Rectangle, the Ellipse and the
   * Rounded Rectangle: a drag is a step also when it changes no pixel, an
   * outline over black in black and the two filled styles with both colors
   * black, also when it is released outside of the picture. A shape without
   * width or without height draws nothing and is no step, but the picture
   * counts as changed: File > New asks whether to save it. That is a click
   * on one pixel and a drag without width, in all three shapes, fill styles
   * and line widths, a drag with Shift whose shorter side is 0, and a drag
   * without height or back to the pixel of the press: for the Rectangle in
   * every fill style and line width, for the Ellipse and the Rounded
   * Rectangle with the outline in the line widths 1 and 3. Measured in
   * Windows 95 Paint for those two as well (2 of 2 each): a drag without
   * height with the outline in the widths 2 and 5, with outline and fill
   * in the width 4, and filled only; a drag back to the pixel of the press
   * in one style and width each. Not measured: the other styles and widths
   * of these two drags, built here as measured for the Rectangle.
   */
  private getStep(end: Point, { history }: DrawingContext): boolean {
    const start = this.startPosition;
    if (end.x === start.x || end.y === start.y) {
      history?.markChanged();
      return false;
    }
    return true;
  }

  /**
   * Draws the shape into the given box, in the colors and with the settings
   * of the drawing context.
   */
  protected abstract drawShape(
    box: Box,
    drawingContext: DrawingContext,
    color: ToolColor,
    targetContext: CanvasRenderingContext2D,
  ): void;

  /**
   * Returns where the drag ends for a pointer at the given position. Measured
   * in Windows 95 Paint: while the Shift key is held, the shape is as wide as
   * high, see getSquareEnd(), and the status bar shows that size.
   */
  private getEnd(x: number, y: number, { shiftKey }: DrawingContext): Point {
    const pointer = { x, y };
    return shiftKey ? getSquareEnd(this.startPosition, pointer) : pointer;
  }

  private draw(
    { x, y }: Point,
    drawingContext: DrawingContext,
    color: ToolColor,
    targetContext: CanvasRenderingContext2D,
  ): void {
    clearContext(drawingContext.previewContext);
    this.drawShape(this.getBox({ x, y }), drawingContext, color, targetContext);
  }

  /**
   * Returns the box between the start and the given end of the drag. As in
   * Windows 95, the column and the row of the larger coordinate are not part
   * of that box, whichever way the pointer was dragged.
   */
  private getBox({ x, y }: Point): Box {
    return {
      left: Math.min(this.startPosition.x, x),
      top: Math.min(this.startPosition.y, y),
      width: Math.abs(x - this.startPosition.x),
      height: Math.abs(y - this.startPosition.y),
    };
  }
}
