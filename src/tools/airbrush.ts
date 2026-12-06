import { getCurrentContext } from '../helpers/current-context';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

/**
 * The smallest distance the airbrush sprays from the pointer, in pixels.
 */
const SMALLEST_RADIUS = 2;

/**
 * Returns the pixels the airbrush of the given size can hit, relative to the
 * pointer.
 *
 * Measured in Windows 95 Paint by spraying until the area was full: it is the
 * circle of pixels that are at most half the size (rounded down) away from
 * the pointer, and at least two pixels for the smallest sizes. So the sizes
 * 2 to 5 spray the same area, as do 6 and 7, 8 and 9, and so on.
 */
export function getSprayArea(size: number): Point[] {
  const radius = Math.max(SMALLEST_RADIUS, Math.floor(size / 2));
  const points: Point[] = [];
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (x * x + y * y <= radius * radius) {
        points.push({ x, y });
      }
    }
  }
  return points;
}

export class Airbrush implements Tool {
  private intervalHandle?: NodeJS.Timeout;
  private currentPosition?: Point;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    if (drawingContext.context) {
      drawingContext.context.fillStyle = color.stroke.value;
    }

    this.currentPosition = { x, y };
    this.spray(drawingContext);
    this.intervalHandle = setInterval(() => this.spray(drawingContext), 30);
  }

  /**
   * Sprays once. Measured in Windows 95 Paint: a size that is changed while
   * the airbrush sprays applies at once, so the size is not the one from the
   * moment the button was pressed.
   */
  spray(drawingContext: DrawingContext): void {
    const { airbrushSize, context } = getCurrentContext(drawingContext);
    if (this.currentPosition && context) {
      const { x, y } = this.currentPosition;
      const points = getSprayArea(airbrushSize);

      for (let i = 0; i < 10; i++) {
        const index = Math.round(Math.random() * (points.length - 1));
        const point = points[index];
        context.fillRect(x + point.x, y + point.y, 1, 1);
      }
    }
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    if (typeof this.intervalHandle !== 'undefined') {
      this.spray(drawingContext);
      this.currentPosition = { x, y };
    }
  }

  onPointerUp(): void {
    if (typeof this.intervalHandle !== 'undefined') {
      clearInterval(this.intervalHandle);
      this.intervalHandle = this.currentPosition = undefined;
    }
  }
}
