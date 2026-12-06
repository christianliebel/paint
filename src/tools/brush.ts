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
