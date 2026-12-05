import { clearContext } from '../helpers/clear-context';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

export class RectangleTool implements Tool {
  private startPosition: Point = { x: 0, y: 0 };

  onPointerDown(x: number, y: number): void {
    this.startPosition = { x, y };
  }

  onPointerMove(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    const { canvas, previewContext } = drawingContext;
    if (canvas && previewContext) {
      this.drawRectangle(x, y, drawingContext, color, previewContext);
    }
  }

  onPointerUp(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    const { canvas, context } = drawingContext;
    if (canvas && context) {
      this.drawRectangle(x, y, drawingContext, color, context);
    }
  }

  private drawRectangle(
    x: number,
    y: number,
    { fillStyle, lineWidth, previewContext }: DrawingContext,
    color: ToolColor,
    targetContext: CanvasRenderingContext2D,
  ): void {
    clearContext(previewContext);

    // The rectangle fills the box between the start and the current position.
    // As in Windows 95, the column and the row of the larger coordinate are
    // not part of that box, whichever way the pointer was dragged.
    const left = Math.min(this.startPosition.x, x);
    const top = Math.min(this.startPosition.y, y);
    const width = Math.abs(x - this.startPosition.x);
    const height = Math.abs(y - this.startPosition.y);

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
    targetContext.fillStyle = color.stroke.value;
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
