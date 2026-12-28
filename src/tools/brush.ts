import { getBrushStroke } from '../helpers/brush-stroke';
import { clearContext } from '../helpers/clear-context';
import { fillBlocks } from '../helpers/fill-line';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor } from '../models/tool';
import { FreehandTool } from './freehand';

/**
 * Draws strokes with the brush chosen in the tool box, see getBrushStroke(),
 * and shows the brush under the pointer while no button is held.
 */
export class BrushTool extends FreehandTool {
  /**
   * Returns twice the size of the brush. Measured in Windows 95 Paint (2 of
   * 2): a stroke of the round brush of four pixels from (250, 90) down to
   * (250, 110) across a side that Undo left on the screen draws x 248 to
   * 251 and makes x 242 to 258 of that side part of the picture; a stroke
   * elsewhere keeps none of it. The same stroke of the round brush of seven
   * pixels draws x 247 to 253 and makes x 236 to 264 part of the picture
   * (1 of 1). Not measured: the other brushes, and the margin above and
   * below a stroke, which take twice their size here.
   *
   * Measured in Windows 95 Paint, not built (2 of 2 each): the Undo of such
   * a stroke leaves none of its pixels, across the sides or away from them,
   * as here. Once a step holds the sides, the Undo of a stroke away from
   * them, from (450, 90) or (500, 90) down to y 110, or from (450, 130)
   * down to y 150, turns the four pixels of the side at x 300 below the
   * end of the stroke white, y 111 to 114 or 151 to 154; why is not known.
   * Here the side stays.
   */
  protected getStepBoxMargin({ brush }: DrawingContext): number {
    return 2 * brush.size;
  }

  onPointerHover(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    const { canvas, previewContext } = drawingContext;
    if (canvas && previewContext) {
      clearContext(previewContext);
      previewContext.fillStyle = color.stroke.value;
      const position = { x, y };
      fillBlocks(
        this.getStroke(position, position, drawingContext),
        previewContext,
      );
    }
  }

  protected getStroke(
    from: Point,
    to: Point,
    { brush }: DrawingContext,
  ): PixelBlock[] {
    return getBrushStroke(from, to, brush);
  }
}
