import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';

/**
 * Returns how far the picture is scrolled, in whole pixels of the picture:
 * (0, 0) unless the window shows another part of the picture than its upper
 * left corner.
 */
export function getScrollPosition({ element }: DrawingContext): Point {
  return element?.scrollPosition ?? { x: 0, y: 0 };
}
