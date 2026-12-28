import { getCurrentContext } from '../helpers/current-context';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

/**
 * The smallest distance the airbrush sprays from the pointer, in pixels.
 */
const SMALLEST_RADIUS = 2;

/**
 * The number of dots the airbrush sprays at once.
 */
const DOTS_PER_BURST = 10;

/**
 * The time between two bursts while the button is held, in milliseconds. It
 * is one tick of the timers of Windows 95, which tick 18.2 times a second.
 */
const BURST_INTERVAL = 55;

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

/**
 * Measured in Windows 95 Paint: the airbrush sprays in bursts of ten dots.
 * Every dot colors one pixel of the area around the pointer, see
 * getSprayArea(). All pixels of the area are equally likely, and a dot may
 * fall on a pixel that has been sprayed before. There is a burst when the
 * button is pressed, one about every 55 milliseconds while it is held and one
 * whenever the pointer moves, around its new position. So the faster the
 * pointer is reported to move, the more is sprayed along its way.
 *
 * Counted in sprays of the sizes 2, 9, 17, 25 and 40: presses of different
 * lengths for the bursts and their pace, 27 000 sprayed pixels for the spread
 * and pointers that jump while the button is held for the moves.
 */
export class Airbrush implements Tool {
  private intervalHandle?: NodeJS.Timeout;
  private currentPosition?: Point;
  /**
   * The dots that the spray has drawn, see getStepBox().
   */
  private dots: PixelBlock[] = [];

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
    this.dots = [];
    this.spray(drawingContext);
    this.intervalHandle = setInterval(
      () => this.spray(drawingContext),
      BURST_INTERVAL,
    );
  }

  /**
   * Sprays one burst. Measured in Windows 95 Paint: a size that is changed
   * while the airbrush sprays applies at once, so the size is not the one
   * from the moment the button was pressed.
   */
  spray(drawingContext: DrawingContext): void {
    const { airbrushSize, context } = getCurrentContext(drawingContext);
    if (this.currentPosition && context) {
      const { x, y } = this.currentPosition;
      const points = getSprayArea(airbrushSize);
      for (let i = 0; i < DOTS_PER_BURST; i++) {
        const point = points[Math.floor(Math.random() * points.length)];
        context.fillRect(x + point.x, y + point.y, 1, 1);
        this.dots.push({ x: x + point.x, y: y + point.y, width: 1, height: 1 });
      }
    }
  }

  /**
   * Returns the part of the picture that the spray changes: its dots.
   *
   * Measured in Windows 95 Paint: a burst on a side of a polygon that Undo
   * left on the screen makes none of the side's pixels beside the dots part
   * of the picture in two of four readings, one pixel next to them in the
   * other two, the same pixel both times, and a burst elsewhere none (1 of
   * 1). Measured, not built: a spray dragged from (250, 90) down by 20
   * across a side kept 6 of the side's pixels beside the dots in one
   * reading and 3, around x 246 to 252, in the other (the dots are random,
   * the rounds differ). Not measured: what decides which pixels are taken;
   * only the dots are kept here.
   */
  getStepBox(): PixelBlock[] {
    return this.dots;
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    if (typeof this.intervalHandle !== 'undefined') {
      this.currentPosition = { x, y };
      this.spray(drawingContext);
    }
  }

  /**
   * Stops spraying. Measured in Windows 95 Paint: the spray is a step also
   * when it changes no pixel, a click and a press held for a second, black
   * on black, also when the button is released outside of the picture,
   * over the grey or outside of the window.
   */
  onPointerUp(): boolean {
    this.stop();
    return true;
  }

  private stop(): void {
    if (typeof this.intervalHandle !== 'undefined') {
      clearInterval(this.intervalHandle);
      this.intervalHandle = this.currentPosition = undefined;
    }
  }

  /**
   * Stops spraying when the stroke is cancelled. Returns false, because the
   * airbrush has nothing of its own to discard: the canvas takes the stroke
   * back, and Undo goes on to take back the last step.
   */
  onCancel(): boolean {
    this.stop();
    return false;
  }
}
