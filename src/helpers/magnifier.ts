import { DEFAULT_MAGNIFIER_SIZE } from '../data/magnifier-sizes';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { hideThumbnailAtNormalSize } from './show-thumbnail';

/**
 * Returns the part of the picture that the Magnifier shows enlarged if it is
 * pressed at the given pixel of the picture: the box of its frame, in pixels
 * of the picture. The view is the size of the area of the window that shows
 * the picture, in pixels of the screen.
 *
 * Measured in Windows 95 Paint, at normal size:
 * - The frame is as large as the view divided by the zoom factor that the
 *   press gives, rounded down: with a view of 715 by 434 pixels, 357 by 217
 *   pixels at 200 %, 178 by 108 at 400 %, 119 by 72 at 600 % and 89 by 54 at
 *   800 %. A view without scroll bars is larger (731 by 450 pixels for a
 *   picture of 300 by 200: 182 by 112 at 400 %), also if the enlarged
 *   picture will need them. The frame is never larger than the picture: for a
 *   picture of 100 by 60, it is the outline of the whole picture.
 * - It begins half of its size, rounded down, before the pointer (89 columns
 *   and 54 rows before it at 400 %, 44 and 27 at 800 %).
 * - Near the edges of the picture, it is moved inside of the picture. It is
 *   not moved into the part of the picture that shows: the window cuts off
 *   what lies outside of it.
 */
export function getMagnifierFrame(
  pointer: Point,
  view: Size,
  picture: Size,
  zoom: number,
): Box {
  const width = Math.min(picture.width, Math.floor(view.width / zoom));
  const height = Math.min(picture.height, Math.floor(view.height / zoom));
  return {
    x: getFrameStart(pointer.x, width, picture.width),
    y: getFrameStart(pointer.y, height, picture.height),
    width,
    height,
  };
}

function getFrameStart(pointer: number, size: number, length: number): number {
  return Math.max(0, Math.min(length - size, pointer - Math.floor(size / 2)));
}

/**
 * Returns how far the picture is to be scrolled after a press of the
 * Magnifier that showed the given frame, in pixels of the picture.
 *
 * Measured in Windows 95 Paint: the first column and row that show are the
 * second ones of the frame, at every zoom factor and also at the edges of
 * the picture (a frame at (245, 149) gives (246, 150), one at (0, 0) gives
 * (1, 1)). The picture is not scrolled further than it can be: a picture
 * that fits into the window when it is enlarged is not scrolled at all.
 */
export function getMagnifiedScrollPosition(frame: Box): Point {
  return { x: frame.x + 1, y: frame.y + 1 };
}

/**
 * Shows the picture in the given size. The Magnifier enlarges the picture to
 * the last size other than the normal size.
 *
 * Measured in Windows 95 Paint: the frame of the Magnifier has the size of
 * the last zoom factor, whether it was chosen with the Magnifier, its
 * options box, Large Size (Ctrl+PgDn) or Custom Zoom (200 % after Custom
 * Zoom, 400 % after 800 % and then Large Size). The entry 1x of the options
 * box and Normal Size do not change it.
 *
 * Back at the normal size, the thumbnail is turned off, see
 * hideThumbnailAtNormalSize().
 */
export function setMagnifierSize(
  drawingContext: DrawingContext,
  magnifierSize: number,
): void {
  const previousSize = drawingContext.magnifierSize;
  drawingContext.magnifierSize = magnifierSize;
  hideThumbnailAtNormalSize(drawingContext, previousSize);
  if (magnifierSize !== 1) {
    drawingContext.previousMagnifierSize = magnifierSize;
  }
}

/**
 * Tells the canvas how far to scroll the picture, in pixels of the picture.
 * A picture that is about to show in another size is scrolled once it does.
 */
export function scrollPictureTo(
  { element }: DrawingContext,
  position: Point,
): void {
  element?.dispatchEvent(
    new CustomEvent<Point>('scroll-picture', {
      detail: position,
      bubbles: true,
      composed: true,
    }),
  );
}

/**
 * Shows the picture as a new picture is shown.
 *
 * Measured in Windows 95 Paint: after File > New and after File > Open, the
 * picture shows at its normal size and is not scrolled, whether it was
 * enlarged before (400 % and 200 %, scrolled) or not (100 %, scrolled). The
 * frame of the Magnifier has the size of 400 % again, also if the last zoom
 * factor was another one. The thumbnail is turned off, see
 * hideThumbnailAtNormalSize().
 */
export function resetView(drawingContext: DrawingContext): void {
  const previousSize = drawingContext.magnifierSize;
  drawingContext.magnifierSize = 1;
  hideThumbnailAtNormalSize(drawingContext, previousSize);
  drawingContext.previousMagnifierSize = DEFAULT_MAGNIFIER_SIZE;
  scrollPictureTo(drawingContext, { x: 0, y: 0 });
}
