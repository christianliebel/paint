import type { Point } from '../models/point';

/**
 * Reports a drag to the status bar the way Windows 95 Paint shows it: the
 * position where the drag started instead of the current position, and the
 * size of the dragged area.
 *
 * The size counts both ends of the drag, so it is one pixel more than the
 * distance between them. Shapes have a negative width or height when they are
 * dragged to the left or upwards (signed). Selections and text boxes always
 * have a positive size.
 */
export function dispatchAreaEvent(
  startPosition: Point,
  endPosition: Point,
  element: HTMLElement | null,
  signed = false,
): void {
  element?.dispatchEvent(
    new CustomEvent('coordinate', {
      detail: { x: startPosition.x, y: startPosition.y },
      bubbles: true,
      composed: true,
    }),
  );
  dispatchAreaSizeEvent(
    getSize(endPosition.x - startPosition.x, signed),
    getSize(endPosition.y - startPosition.y, signed),
    element,
  );
}

/**
 * Reports the size of an area to the status bar and leaves the position it
 * shows as it is.
 */
export function dispatchAreaSizeEvent(
  width: number,
  height: number,
  element: HTMLElement | null,
): void {
  element?.dispatchEvent(
    new CustomEvent('area', {
      detail: { width, height },
      bubbles: true,
      composed: true,
    }),
  );
}

/**
 * Removes the size of the dragged area from the status bar.
 */
export function dispatchAreaEndEvent(element: HTMLElement | null): void {
  element?.dispatchEvent(
    new CustomEvent('area', { bubbles: true, composed: true }),
  );
}

function getSize(distance: number, signed: boolean): number {
  const size = Math.abs(distance) + 1;
  return signed && distance < 0 ? -size : size;
}
