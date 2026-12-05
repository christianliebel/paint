import { clearContext } from '../helpers/clear-context';
import {
  getEllipseInterior,
  getEllipseOutline,
  getSolidEllipse,
} from '../helpers/ellipse-spans';
import type { Span } from '../helpers/ellipse-spans';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

export class EllipseTool implements Tool {
  /**
   * The largest width and height of the ellipse itself. In a larger box, the
   * ellipse is stretched in the middle.
   */
  protected readonly cornerSize: number = Infinity;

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
      this.drawEllipse(x, y, drawingContext, color, previewContext);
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
      this.drawEllipse(x, y, drawingContext, color, context);
    }
  }

  private drawEllipse(
    x: number,
    y: number,
    { fillStyle, lineWidth, previewContext }: DrawingContext,
    color: ToolColor,
    targetContext: CanvasRenderingContext2D,
  ): void {
    clearContext(previewContext);

    // The ellipse fills the box between the start and the current position.
    // As in Windows 95, the column and the row of the larger coordinate are
    // not part of that box, whichever way the pointer was dragged.
    const origin = {
      x: Math.min(this.startPosition.x, x),
      y: Math.min(this.startPosition.y, y),
    };
    const width = Math.abs(x - this.startPosition.x);
    const height = Math.abs(y - this.startPosition.y);

    if (!fillStyle.stroke) {
      const ellipse = getSolidEllipse(width, height, this.cornerSize);
      this.drawRows(targetContext, origin, ellipse, color.fill.value);
      return;
    }

    if (fillStyle.fill) {
      const interior = getEllipseInterior(
        width,
        height,
        lineWidth,
        this.cornerSize,
      );
      this.drawRows(targetContext, origin, interior, color.fill.value);
    }

    const outline = getEllipseOutline(
      width,
      height,
      lineWidth,
      this.cornerSize,
    );
    this.drawRows(targetContext, origin, outline, color.stroke.value);
  }

  private drawRows(
    context: CanvasRenderingContext2D,
    origin: Point,
    rows: Span[][],
    color: string,
  ): void {
    context.fillStyle = color;
    rows.forEach((spans, row) => {
      for (const { left, right } of spans) {
        context.fillRect(origin.x + left, origin.y + row, right - left + 1, 1);
      }
    });
  }
}
