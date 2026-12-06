import { clearContext } from '../helpers/clear-context';
import { drawCircle } from '../helpers/draw-circle';
import { line } from 'bresenham-zingl';
import type { Brush } from '../models/brush';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

/**
 * Returns the brush as it is drawn. Measured in Windows 95 Paint: every brush
 * of one pixel leaves that pixel, and its strokes are one pixel wide. So a
 * slanted brush of that size is drawn like a square one, which needs nothing
 * to keep its strokes closed.
 */
function getShape(brush: Brush): Brush {
  return brush.size === 1 ? { type: 'square', size: 1 } : brush;
}

export class BrushTool implements Tool {
  private previous: Point = { x: 0, y: 0 };

  onPointerHover(
    x: number,
    y: number,
    { canvas, brush, previewContext }: DrawingContext,
    color: ToolColor,
  ): void {
    if (canvas && previewContext) {
      clearContext(previewContext);
      previewContext.fillStyle = color.stroke.value;
      this.drawBrush(x, y, getShape(brush), previewContext);
    }
  }

  onPointerDown(
    x: number,
    y: number,
    { brush, context }: DrawingContext,
    color: ToolColor,
  ): void {
    if (context) {
      context.fillStyle = color.stroke.value;
      this.drawBrush(x, y, getShape(brush), context);
      this.previous = { x, y };
    }
  }

  onPointerMove(
    x: number,
    y: number,
    { brush, context }: DrawingContext,
  ): void {
    if (context) {
      let previousBresenham = { ...this.previous };
      line(this.previous.x, this.previous.y, x, y, (x, y) => {
        // Position difference is required for forward lines to ensure
        // continuous drawing.
        const diff = { x: x - previousBresenham.x, y: y - previousBresenham.y };
        this.drawBrush(x, y, getShape(brush), context, diff);
        previousBresenham = { x, y };
      });
      this.previous = { x, y };
    }
  }

  drawBrush(
    x: number,
    y: number,
    { type, size }: Brush,
    context: CanvasRenderingContext2D,
    posDiff?: Point,
  ): void {
    if (type === 'circle') {
      return drawCircle(x, y, size, context);
    }

    const diff = Math.floor(size / 2);
    if (type === 'square') {
      return this.drawSquare(x, y, diff, size, context);
    }

    const correction = size % 2 === 0 ? -1 : 0;
    const yCorr = posDiff ? y - Math.min(0, posDiff.y) : 0;
    if (type === 'forward-diagonal') {
      if (posDiff && posDiff.y !== 0) {
        const xCorr = posDiff.y === -1 && posDiff.x === -1 ? x : x - 1;
        this.drawForwardLine(xCorr, yCorr, diff, correction, context);
      }
      this.drawForwardLine(x, y, diff, correction, context);
      return;
    }

    if (type === 'backward-diagonal') {
      if (posDiff && posDiff.y !== 0) {
        const xCorr = posDiff.y === -1 && posDiff.x === 1 ? x : x + 1;
        this.drawBackwardLine(xCorr, yCorr, diff, correction, context);
      }
      this.drawBackwardLine(x, y, diff, correction, context);
      return;
    }

    throw new Error('Unknown brush type.');
  }

  drawSquare(
    x: number,
    y: number,
    diff: number,
    size: number,
    context: CanvasRenderingContext2D,
  ): void {
    context.fillRect(x - diff, y - diff, size, size);
  }

  drawForwardLine(
    x: number,
    y: number,
    diff: number,
    correction: number,
    context: CanvasRenderingContext2D,
  ): void {
    const start = { x: x - diff, y: y + diff + correction };
    const end = { x: x + diff + correction, y: y - diff };
    line(start.x, start.y, end.x, end.y, (x, y) => {
      context.fillRect(x, y, 1, 1);
    });
  }

  drawBackwardLine(
    x: number,
    y: number,
    diff: number,
    correction: number,
    context: CanvasRenderingContext2D,
  ): void {
    const start = { x: x - diff, y: y - diff };
    const end = { x: x + diff + correction, y: y + diff + correction };
    line(start.x, start.y, end.x, end.y, (x, y) => {
      context.fillRect(x, y, 1, 1);
    });
  }
}
