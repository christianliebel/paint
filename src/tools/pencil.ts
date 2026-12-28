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
 * The marks of the pixels of a stroke, see PencilTool.onPointerUp(): the
 * line of one pixel through its points wins.
 */
const WIDE = 1;
const THIN = 2;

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
   * The pixels of a stroke wider than one pixel, marked WIDE, and of the
   * line of one pixel through its points, marked THIN, see onPointerUp().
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
    this.forgetStroke();
    this.history = drawingContext.history ?? undefined;
    super.onPointerDown(x, y, drawingContext, color);
  }

  /**
   * Ends the stroke as a step. The pixels of a stroke wider than one pixel
   * outside of the line of one pixel through its points become part of the
   * pictures of the steps before, so that its Undo leaves them: Windows 95
   * Paint does so, and the app does the same, though Undo then does not
   * take the whole stroke back.
   *
   * Measured in Windows 95 Paint (2 of 2 each), with and without sides of a
   * polygon that Undo left on the screen: the Undo of a red stroke from
   * (450, 90) down to (450, 110), 150 pixels away from them, puts back only
   * x 450, y 90 to 110, and the same stroke at x 250 across them leaves the
   * same pixels 200 pixels further left. At size 3 the 44 pixels at x 449
   * and 451, y 90 to 110, and (450, 89) and (450, 111) stay; at size 2 the
   * 23 pixels at x 449, y 89 to 110, and (450, 89); at size 4 71 of its 92
   * pixels, all but the line; at sizes 5, 6, 20 and 50 all but those 21
   * pixels, also the ends of the column x 450 beyond the points. A click
   * at size 3 draws a plus of 5 pixels, and its 4 outer ones stay; at
   * sizes 5, 6, 20 and 50 all of its 21, 24, 316 and 1976 pixels stay but
   * the one at the point. A stroke kept straight by the Shift key from
   * (290, 140) to (310, 140) leaves rows 139 and 141, x 290 to 310, and
   * (289, 140) and (311, 140). The size at the Undo makes no difference.
   * Without such sides, Repeat brings the whole stroke back and a second
   * Undo leaves the same pixels; of three strokes at size 3, each Undo
   * puts back the line of its own stroke, the last one first, the outer
   * pixels of all three staying, and each Repeat brings a line back, the
   * first one first. Across the sides, they stay through two more Undo and
   * Repeat (6 strokes, down, up, left and right); a press of the Polygon
   * tool afterwards keeps them, and View Bitmap and a change of the zoom
   * show them. Not measured: the sizes above 50.
   */
  onPointerUp(): boolean {
    const kept = this.mask?.getRuns(WIDE) ?? [];
    const { history } = this;
    this.forgetStroke();
    history?.keepShownPixels(kept);
    return super.onPointerUp();
  }

  /**
   * Forgets the stroke that Esc or the other button has cancelled: it keeps
   * nothing, and no release follows. Undo goes on to take back the last
   * step. A command that discards or finishes the drawing while the press
   * is held, such as File > New, opening a file, File > Save or Image >
   * Invert Colors, leaves the stroke going on: its release records it and
   * keeps its outer pixels as for any stroke. Not measured: such a command
   * during a stroke wider than one pixel.
   */
  onDragCancel(): boolean {
    this.forgetStroke();
    return false;
  }

  /**
   * Frees the pixels collected for the stroke, see onPointerUp().
   */
  private forgetStroke(): void {
    this.mask = undefined;
    this.history = undefined;
  }

  /**
   * Returns twice the size of the Pencil. Measured in Windows 95 Paint: a
   * stroke at size 1 from (250, 90) down to (250, 110) across a side that
   * Undo left on the screen makes x 248 to 252 of that side part of the
   * picture (every scene twice), a stroke elsewhere none (1 of 1); clicks
   * one and two pixels below a side make five pixels of it part of the
   * picture each, one three pixels below none (1 of 1). At size 3 the same
   * stroke makes x 244 to 256 of it part of the picture, and so does a
   * click at (250, 100); a stroke kept straight by the Shift key from (290,
   * 140) to (310, 140) makes y 134 to 146 of the side at x 300 part of it.
   * At size 2 the stroke makes x 246 to 254 part of it, at size 4 x 242 to
   * 258 (2 of 2 each). Not measured: the sizes above 4.
   */
  protected getStepBoxMargin({ pencilSize }: DrawingContext): number {
    return 2 * pencilSize;
  }

  protected getStroke(
    from: Point,
    to: Point,
    { pencilSize, canvas }: DrawingContext,
  ): PixelBlock[] {
    const blocks = getLine(from, to, pencilSize);
    if (pencilSize > 1 && canvas) {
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
