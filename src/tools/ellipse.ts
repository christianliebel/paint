import { getLineColor } from '../helpers/black-and-white';
import {
  getEllipseInterior,
  getEllipseOutline,
  getSolidEllipse,
} from '../helpers/ellipse-spans';
import type { Span } from '../helpers/ellipse-spans';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
import { ShapeTool } from './shape';
import type { Box } from './shape';

export class EllipseTool extends ShapeTool {
  /**
   * The largest width and height of the ellipse itself. In a larger box, the
   * ellipse is stretched in the middle.
   */
  protected readonly cornerSize: number = Infinity;

  protected drawShape(
    box: Box,
    drawingContext: DrawingContext,
    color: ToolColor,
    targetContext: CanvasRenderingContext2D,
  ): void {
    const { width, height } = box;
    const { fillStyle, lineWidth } = drawingContext;
    if (!fillStyle.stroke) {
      const ellipse = getSolidEllipse(width, height, this.cornerSize);
      this.drawRows(targetContext, box, ellipse, color.fill.value);
      return;
    }

    if (fillStyle.fill) {
      const interior = getEllipseInterior(
        width,
        height,
        lineWidth,
        this.cornerSize,
      );
      this.drawRows(targetContext, box, interior, color.fill.value);
    }

    const outline = getEllipseOutline(
      width,
      height,
      lineWidth,
      this.cornerSize,
    );
    this.drawRows(
      targetContext,
      box,
      outline,
      getLineColor(color.stroke.value, lineWidth, drawingContext),
    );
  }

  private drawRows(
    context: CanvasRenderingContext2D,
    box: Box,
    rows: Span[][],
    color: string,
  ): void {
    context.fillStyle = color;
    rows.forEach((spans, row) => {
      for (const { left, right } of spans) {
        context.fillRect(box.left + left, box.top + row, right - left + 1, 1);
      }
    });
  }
}
