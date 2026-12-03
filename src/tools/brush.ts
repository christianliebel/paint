import { clearContext } from '../helpers/clear-context';
import { drawCircle } from '../helpers/draw-circle';
import {
  getBrushSizeForPressure,
  interpolatePenPressure,
  normalizePenPressure,
} from '../helpers/pressure';
import { line } from 'bresenham-zingl';
import type { Brush } from '../models/brush';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

export class BrushTool implements Tool {
  private previous: Point = { x: 0, y: 0 };
  private previousPressure = 1;

  onPointerHover(
    x: number,
    y: number,
    { canvas, brush, previewContext }: DrawingContext,
    color: ToolColor,
  ): void {
    if (canvas && previewContext) {
      clearContext(previewContext);
      previewContext.fillStyle = color.stroke.value;
      this.drawBrush(x, y, brush, previewContext);
    }
  }

  onPointerDown(
    x: number,
    y: number,
    { brush, context }: DrawingContext,
    color: ToolColor,
    pressure = 1,
  ): void {
    if (context) {
      context.fillStyle = color.stroke.value;
      this.drawBrush(
        x,
        y,
        { ...brush, size: getBrushSizeForPressure(brush.size, pressure) },
        context,
      );
      this.previous = { x, y };
      this.previousPressure = normalizePenPressure(pressure);
    }
  }

  onPointerMove(
    x: number,
    y: number,
    { brush, context }: DrawingContext,
    _color?: ToolColor,
    pressure = 1,
  ): void {
    if (context) {
      let previousBresenham = { ...this.previous };
      const start = { ...this.previous };
      const startPressure = this.previousPressure;
      const endPressure = normalizePenPressure(pressure);
      const steps = Math.max(
        Math.abs(x - start.x),
        Math.abs(y - start.y),
      );
      line(start.x, start.y, x, y, (pointX, pointY) => {
        // Position difference is required for forward lines to ensure
        // continuous drawing.
        const diff = {
          x: pointX - previousBresenham.x,
          y: pointY - previousBresenham.y,
        };
        const progress =
          steps === 0
            ? 1
            : Math.max(
                Math.abs(pointX - start.x),
                Math.abs(pointY - start.y),
              ) / steps;
        const interpolatedPressure = interpolatePenPressure(
          startPressure,
          endPressure,
          progress,
        );
        this.drawBrush(
          pointX,
          pointY,
          {
            ...brush,
            size: getBrushSizeForPressure(brush.size, interpolatedPressure),
          },
          context,
          diff,
        );
        previousBresenham = { x: pointX, y: pointY };
      });
      this.previous = { x, y };
      this.previousPressure = endPressure;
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
