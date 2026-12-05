import { clearContext } from '../helpers/clear-context';
import { drawCircle } from '../helpers/draw-circle';
import { getLinePoints } from '../helpers/line-points';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

export class LineTool implements Tool {
  private startPosition: Point = { x: 0, y: 0 };

  onPointerDown(
    x: number,
    y: number,
    { previewContext, context }: DrawingContext,
    color: ToolColor,
  ): void {
    if (previewContext && context) {
      this.startPosition = { x, y };
      previewContext.fillStyle = context.fillStyle = color.stroke.value;
    }
  }

  onPointerMove(
    x: number,
    y: number,
    { previewContext, canvas, lineWidth }: DrawingContext,
  ): void {
    if (canvas && previewContext) {
      this.drawLine(x, y, previewContext, previewContext, lineWidth);
    }
  }

  onPointerUp(
    x: number,
    y: number,
    { previewContext, context, canvas, lineWidth }: DrawingContext,
  ): void {
    if (previewContext && context && canvas) {
      this.drawLine(x, y, context, previewContext, lineWidth);
    }
  }

  drawLine(
    x: number,
    y: number,
    targetContext: CanvasRenderingContext2D,
    previewContext: CanvasRenderingContext2D,
    lineWidth: number,
  ): void {
    clearContext(previewContext);
    // Windows 95 does not draw lines that are wider than one pixel by stamping
    // the pen along the thin line. Apart from horizontal and vertical lines,
    // wider lines still differ from the original.
    for (const point of getLinePoints(this.startPosition, { x, y })) {
      drawCircle(point.x, point.y, lineWidth, targetContext);
    }
  }
}
