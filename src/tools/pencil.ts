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

  /**
   * Returns twice the size of the Pencil. Measured in Windows 95 Paint: a
   * stroke at size 1 from (250, 90) down to (250, 110) across a side that
   * Undo left on the screen makes x 248 to 252 of that side part of the
   * picture (every scene twice), a stroke elsewhere none (1 of 1); clicks
   * one and two pixels below a side make five pixels of it part of the
   * picture each, one three pixels below none (1 of 1). At size 3 the same
   * stroke makes x 244 to 256 of it part of the picture (1 of 1). Not
   * measured: the other sizes, which take twice their size here. Measured,
   * not built: the Undo of a red stroke at size 3 across a side paints
   * again only the line of one pixel through the points of the stroke; its
   * two outer columns or rows and its two end pixels stay red on the
   * screen, also where they cross the side, (249, 100) and (251, 100) for
   * the stroke at x 250, and through two more Undo and Repeat, whatever the
   * place and the direction (1 of 1 each, 6 strokes, down, up, left and
   * right). Not measured: whether those pixels are part of the picture.
   */
  protected getStepBoxMargin({ pencilSize }: DrawingContext): number {
    return 2 * pencilSize;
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
