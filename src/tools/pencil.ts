import { getLineColor } from '../helpers/black-and-white';
import { fillBlocks, getLine } from '../helpers/fill-line';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor } from '../models/tool';
import { FreehandTool } from './freehand';

/**
 * How many pixels the part of the picture that a stroke changes reaches
 * beyond the stroke on every side, see getStepBox().
 */
const STEP_BOX_MARGIN = 2;

/**
 * Measured in Windows 95 Paint: the Pencil draws like the Line tool. Where it
 * is pressed, it leaves the dot of a click with the Line tool. Every position
 * the pointer reaches is connected with the one before by the line that the
 * Line tool draws between the two.
 *
 * The Pencil has a size of its own for that. It is one pixel, and only the
 * plus and the minus key change it, see changeToolSize().
 */
export class PencilTool extends FreehandTool {
  protected readonly isLockedByShift = true;
  /**
   * The box around the pixels that the stroke has drawn so far.
   */
  private strokeBox?: {
    left: number;
    top: number;
    right: number;
    bottom: number;
  };

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    this.strokeBox = undefined;
    super.onPointerDown(x, y, drawingContext, color);
  }

  /**
   * Returns the box around the stroke, two pixels wider on every side.
   * Measured in Windows 95 Paint (every scene twice): a stroke of the
   * Pencil at size 1 from (250, 90) down to (250, 110) across a side that
   * Undo left on the screen makes x 248 to 252 of that side part of the
   * picture. Not measured: other sizes, which take the same margin here.
   */
  getStepBox(): PixelBlock | undefined {
    const box = this.strokeBox;
    return (
      box && {
        x: box.left - STEP_BOX_MARGIN,
        y: box.top - STEP_BOX_MARGIN,
        width: box.right - box.left + 2 * STEP_BOX_MARGIN,
        height: box.bottom - box.top + 2 * STEP_BOX_MARGIN,
      }
    );
  }

  protected getStroke(
    from: Point,
    to: Point,
    { pencilSize }: DrawingContext,
  ): PixelBlock[] {
    return getLine(from, to, pencilSize);
  }

  /**
   * Measured in Windows 95 Paint: in black and white, the Pencil draws in
   * black or white, see getLineColor(). Not measured: the Pencil larger
   * than one pixel; it takes the pattern here, like the lines of the Line
   * tool.
   */
  protected paint(
    blocks: PixelBlock[],
    { stroke }: ToolColor,
    drawingContext: DrawingContext,
  ): void {
    const { context, pencilSize } = drawingContext;
    for (const { x, y, width, height } of blocks) {
      const box = (this.strokeBox ??= { left: x, top: y, right: x, bottom: y });
      box.left = Math.min(box.left, x);
      box.top = Math.min(box.top, y);
      box.right = Math.max(box.right, x + width);
      box.bottom = Math.max(box.bottom, y + height);
    }
    if (context) {
      context.fillStyle = getLineColor(
        stroke.value,
        pencilSize,
        drawingContext,
      );
      fillBlocks(blocks, context);
    }
  }
}
