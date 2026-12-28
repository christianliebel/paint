import { getLineColor } from '../helpers/black-and-white';
import { fillBlocks, getLine } from '../helpers/fill-line';
import type { History } from '../helpers/history';
import { StrokeMask } from '../helpers/stroke-mask';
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
/**
 * The marks of the pixels of a stroke, see PencilTool.onPointerUp(): the
 * line of one pixel through its points wins.
 */
const WIDE = 1;
const THIN = 2;

export class PencilTool extends FreehandTool {
  protected readonly isLockedByShift = true;

  /**
   * The pixels of the stroke, marked WIDE, and of the line of one pixel
   * through its points, marked THIN, once a step has been recorded over the
   * sides of a polygon that Undo left on the screen, see onPointerUp().
   */
  private mask?: StrokeMask;
  /**
   * The history of the picture that the stroke is drawn in.
   */
  private history?: History;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    this.mask = undefined;
    this.history = drawingContext.history ?? undefined;
    super.onPointerDown(x, y, drawingContext, color);
  }

  /**
   * Ends the stroke as a step. Over sides that a step holds, the pixels of
   * a stroke wider than one pixel outside of the line of one pixel through
   * its points become part of the pictures of the steps before, so that its
   * Undo leaves them.
   *
   * Measured in Windows 95 Paint: the Undo of a red stroke at size 3 across
   * a side puts back only the line of one pixel through the points of the
   * stroke; its two outer columns or rows and its two end pixels stay red,
   * also where they cross the side, (249, 100) and (251, 100) for the stroke
   * at x 250, and through two more Undo and Repeat, whatever the place and
   * the direction (2 of 2 each, 6 strokes, down, up, left and right). They
   * are part of the picture: a press of the Polygon tool afterwards keeps
   * all 44 of them (2 of 2), and View Bitmap and a change of the zoom show
   * them (2 of 2 each).
   *
   * Not measured, and kept here as for that stroke, once a step holds sides
   * anywhere in the picture: a stroke at size 3 far away from the sides,
   * whose outer pixels stay through Undo as well; the sizes 2 and 4, which
   * keep 23 and 71 pixels of the same stroke; a click at size 3, which
   * keeps 4; a stroke kept straight by the Shift key, which keeps 56.
   * Without such sides, Undo puts back the whole stroke here.
   */
  onPointerUp(): boolean {
    const kept = this.mask?.getRuns(WIDE) ?? [];
    this.mask = undefined;
    this.history?.keepShownPixels(kept);
    this.history = undefined;
    return super.onPointerUp();
  }

  /**
   * Returns twice the size of the Pencil. Measured in Windows 95 Paint: a
   * stroke at size 1 from (250, 90) down to (250, 110) across a side that
   * Undo left on the screen makes x 248 to 252 of that side part of the
   * picture (every scene twice), a stroke elsewhere none (1 of 1); clicks
   * one and two pixels below a side make five pixels of it part of the
   * picture each, one three pixels below none (1 of 1). At size 3 the same
   * stroke makes x 244 to 256 of it part of the picture (2 of 2). Not
   * measured: the other sizes, which take twice their size here.
   */
  protected getStepBoxMargin({ pencilSize }: DrawingContext): number {
    return 2 * pencilSize;
  }

  protected getStroke(
    from: Point,
    to: Point,
    { pencilSize, history, canvas }: DrawingContext,
  ): PixelBlock[] {
    const blocks = getLine(from, to, pencilSize);
    if (pencilSize > 1 && canvas && history?.hasHeldPixels()) {
      this.mask ??= new StrokeMask(canvas);
      this.mask.mark(blocks, WIDE);
      this.mask.mark(getLine(from, to, 1), THIN);
    }
    return blocks;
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
