import { getLineColor } from '../helpers/black-and-white';
import { fillBlocks, getLine } from '../helpers/fill-line';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor } from '../models/tool';
import { FreehandTool } from './freehand';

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
