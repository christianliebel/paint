import { getLineColor } from '../helpers/black-and-white';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
import { ShapeTool } from './shape';
import type { Box } from './shape';

export class RectangleTool extends ShapeTool {
  protected drawShape(
    { left, top, width, height }: Box,
    drawingContext: DrawingContext,
    color: ToolColor,
    targetContext: CanvasRenderingContext2D,
  ): void {
    const { fillStyle, lineWidth } = drawingContext;
    if (!fillStyle.stroke) {
      targetContext.fillStyle = color.fill.value;
      targetContext.fillRect(left, top, width, height);
      return;
    }

    // Windows 95 does not draw a thin outline that consists of a single pixel.
    if (lineWidth === 1 && width === 1 && height === 1) {
      return;
    }

    // The outline grows inwards. If it leaves no room for an interior, it
    // covers the whole box.
    const innerWidth = width - 2 * lineWidth;
    const innerHeight = height - 2 * lineWidth;
    targetContext.fillStyle = getLineColor(
      color.stroke.value,
      lineWidth,
      drawingContext,
    );
    if (innerWidth <= 0 || innerHeight <= 0) {
      targetContext.fillRect(left, top, width, height);
      return;
    }

    const innerLeft = left + lineWidth;
    const innerTop = top + lineWidth;
    targetContext.fillRect(left, top, width, lineWidth);
    targetContext.fillRect(left, innerTop + innerHeight, width, lineWidth);
    targetContext.fillRect(left, innerTop, lineWidth, innerHeight);
    targetContext.fillRect(
      innerLeft + innerWidth,
      innerTop,
      lineWidth,
      innerHeight,
    );

    if (fillStyle.fill) {
      targetContext.fillStyle = color.fill.value;
      targetContext.fillRect(innerLeft, innerTop, innerWidth, innerHeight);
    }
  }
}
