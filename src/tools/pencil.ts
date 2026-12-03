import { line } from 'bresenham-zingl';
import {
  interpolatePenPressure,
  normalizePenPressure,
} from '../helpers/pressure';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

export class PencilTool implements Tool {
  private previous: Point = { x: 0, y: 0 };
  private previousPressure = 1;

  onPointerDown(
    x: number,
    y: number,
    { context }: DrawingContext,
    color: ToolColor,
    pressure = 1,
  ): void {
    if (context) {
      context.fillStyle = color.stroke.value;
      this.drawPoint(x, y, context, pressure);
      this.previous = { x, y };
      this.previousPressure = normalizePenPressure(pressure);
    }
  }

  onPointerMove(
    x: number,
    y: number,
    { context }: DrawingContext,
    _color?: ToolColor,
    pressure = 1,
  ): void {
    if (context) {
      const start = { ...this.previous };
      const startPressure = this.previousPressure;
      const endPressure = normalizePenPressure(pressure);
      const steps = Math.max(
        Math.abs(x - start.x),
        Math.abs(y - start.y),
      );
      line(start.x, start.y, x, y, (pointX, pointY) => {
        const progress =
          steps === 0
            ? 1
            : Math.max(
                Math.abs(pointX - start.x),
                Math.abs(pointY - start.y),
              ) / steps;
        this.drawPoint(
          pointX,
          pointY,
          context,
          interpolatePenPressure(startPressure, endPressure, progress),
        );
      });
      this.previous = { x, y };
      this.previousPressure = endPressure;
    }
  }

  private drawPoint(
    x: number,
    y: number,
    context: CanvasRenderingContext2D,
    pressure: number,
  ): void {
    const previousAlpha = context.globalAlpha;
    context.globalAlpha = previousAlpha * normalizePenPressure(pressure);
    context.fillRect(x, y, 1, 1);
    context.globalAlpha = previousAlpha;
  }
}
