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

/**
 * Returns how far the picture is scrolled, in pixels of the screen, which
 * may be parts of a pixel of the picture when it is enlarged.
 */
export function getScrollOffset(drawingContext: DrawingContext): Point {
  const { element, magnifierSize } = drawingContext;
  if (element?.scrollOffset) {
    return element.scrollOffset;
  }

  const { x, y } = getScrollPosition(drawingContext);
  return { x: x * magnifierSize, y: y * magnifierSize };
}
