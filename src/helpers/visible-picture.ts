import type { DrawingContext } from '../models/drawing-context';
import type { Box } from '../models/selection';
import { getScrollPosition } from './get-scroll-position';

/**
 * The width of the strip around the picture that holds the handles of the
 * picture, in pixels of the screen.
 */
export const PICTURE_MARGIN = 3;

/**
 * Returns the part of the picture that the window shows, in pixels of the
 * picture: all of a picture that is smaller than the area that shows it, and
 * else what lies in that area, which begins with the strip around the picture
 * unless the picture is scrolled.
 *
 * Measured in Windows 95 Paint: an area of 715 by 434 pixels shows the
 * columns 0 to 711 and the rows 0 to 430 of a larger picture that is not
 * scrolled.
 *
 * The picture must be shown in its own size, not enlarged.
 */
export function getVisiblePicture(drawingContext: DrawingContext): Box {
  const { canvas, element } = drawingContext;
  const picture = { width: canvas?.width ?? 0, height: canvas?.height ?? 0 };
  const view = element?.viewSize;
  if (!view) {
    return { x: 0, y: 0, ...picture };
  }

  const scrolled = getScrollPosition(drawingContext);
  const [x, width] = getVisibleSpan(scrolled.x, view.width, picture.width);
  const [y, height] = getVisibleSpan(scrolled.y, view.height, picture.height);
  return { x, y, width, height };
}

/**
 * Returns the first column or row that shows and how many of them show.
 */
function getVisibleSpan(
  scrolled: number,
  view: number,
  picture: number,
): [number, number] {
  const start = Math.max(0, scrolled - PICTURE_MARGIN);
  const end = Math.min(picture, scrolled + view - PICTURE_MARGIN);
  return [start, Math.max(0, end - start)];
}
