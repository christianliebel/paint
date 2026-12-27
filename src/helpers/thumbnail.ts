import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { fitFloatingWindow } from './floating-bars';
import type { PageRoom } from './page-edge';
import type { FrameHandle } from './selection-frame';
import {
  hitSizingFrame,
  resizeByFrame,
  SIZING_FRAME_WIDTH,
} from './sizing-frame';
import { THUMBNAIL_TITLE_HEIGHT } from './thumbnail-dock';
import { PICTURE_MARGIN } from './visible-picture';

/**
 * The size of the thumbnail window when it shows first, its frame included.
 *
 * Measured in Windows 95 Paint: 120 by 120 pixels.
 */
export const THUMBNAIL_FIRST_SIZE: Readonly<Size> = { width: 120, height: 120 };

/**
 * The smallest size of the thumbnail window, its frame included.
 *
 * Measured in Windows 95 Paint: the lower right corner of a window of 120 by
 * 120 pixels, dragged by (-200, -154), stopped at 64 by 64 pixels, also while
 * it was held. The largest size was not reached: dragged to the last pixel
 * of the screen, the window was 726 by 545 pixels.
 */
export const THUMBNAIL_MIN_SIZE: Readonly<Size> = { width: 64, height: 64 };

/**
 * How far the corners of the frame reach along its sides, in pixels, see
 * hitThumbnailFrame().
 */
const CORNER_LENGTH = 19;

/**
 * Where the thumbnail window lies first, relative to the picture's first
 * pixel when the picture is not scrolled.
 *
 * Measured in Windows 95 Paint: its frame at (9, 9) from the picture's
 * first pixel, whatever the size and place of Paint's window when the
 * thumbnail shows first, and not kept on the screen where that lies past
 * an edge of it (6 readings with the bars at their first places, where it
 * lay at (75, 56) from the window's corner: maximized, 415 by 520 pixels
 * at (10, 10), 275 by 400 at (-100, -18) and (650, 299), and at (200, 100)
 * and (420, 60)). It follows the picture when the bars move: with the
 * tool box hidden or floating the picture and the thumbnail begin 57
 * columns further left, with the colour box or the status bar hidden
 * neither moves (12 readings, 6 states of the bars, each twice); with
 * the tool box docked at the right the picture and the thumbnail begin 57
 * columns further left, with the colour box docked at the top both begin
 * 49 rows lower (5 readings: each twice, both at once once). The colour
 * box does not dock at the left. Not measured: a thumbnail first made
 * while the picture is scrolled, or magnified in another way than by
 * View > Zoom > Large Size from 100 %.
 */
const FIRST_PLACE: Readonly<Point> = { x: 9, y: 9 };

/**
 * Returns the size of the part of the thumbnail window that shows the
 * picture, for a window of the given size, floating or docked.
 *
 * Measured in Windows 95 Paint: a frame of 4 pixels, a title bar of 15 rows,
 * one row below it, and a sunken edge of 2 pixels around the view. A window
 * of 120 by 120 pixels has a view of 108 by 92 pixels, one of 270 by 220
 * pixels a view of 258 by 192 pixels, the smallest one of 64 by 64 pixels a
 * view of 52 by 36 pixels. The window is never smaller, see
 * THUMBNAIL_MIN_SIZE. Docked, it has neither the title bar nor the row
 * below it, see THUMBNAIL_TITLE_HEIGHT: docked at (20, -1), 112 by 96
 * pixels, its view reached from (26, 5) to (125, 88), 100 by 84 pixels.
 */
export function getThumbnailViewSize(
  { width, height }: Size,
  docked = false,
): Size {
  const title = docked ? 0 : THUMBNAIL_TITLE_HEIGHT;
  return {
    width: width - 2 * (SIZING_FRAME_WIDTH + 2),
    height: height - 2 * (SIZING_FRAME_WIDTH + 2) - title,
  };
}

/**
 * The part of the picture that the thumbnail shows: the box of the picture
 * that it draws (in pixels of the picture) and where the box's first pixel
 * goes in the view. The rest of the view is silver.
 */
export interface ThumbnailPart {
  source: Box;
  target: Point;
}

/**
 * Returns the part of the picture that the thumbnail shows, given how far
 * the picture is scrolled in the main view (in whole pixels of the picture),
 * the size of the picture and the size of the thumbnail's view.
 *
 * Measured in Windows 95 Paint, at 400 %: the thumbnail shows the picture in
 * its own size, one pixel of the picture on one pixel of the screen.
 * - In a direction in which the picture is larger than the view, it begins
 *   with the main view's first pixel: with the strip of 3 pixels before the
 *   picture when the picture is not scrolled (the picture's pixel (0, 0) at
 *   the view's (3, 3)), with the pixel the main view begins with when it is
 *   (scrolled to (176, 0): the column 176 and the strip above the picture;
 *   to (176, 108): the pixel (176, 108)). It never shows past the picture's
 *   end: a picture of 300 by 200 pixels scrolled to (124, 94), the main
 *   view's end, showed from (42, 8) in a view of 258 by 192 pixels.
 * - In a direction in which the picture is not larger than the view, it
 *   shows from the picture's first pixel at the view's first one, without
 *   the strip, however the main view is scrolled: pictures of 200 by 150
 *   and of 100 by 60 pixels in a view of 258 by 192 pixels.
 */
export function getThumbnailPart(
  scrolled: Point,
  picture: Size,
  view: Size,
): ThumbnailPart {
  const [x, targetX, width] = getPartSpan(
    scrolled.x,
    picture.width,
    view.width,
  );
  const [y, targetY, height] = getPartSpan(
    scrolled.y,
    picture.height,
    view.height,
  );
  return {
    source: { x, y, width, height },
    target: { x: targetX, y: targetY },
  };
}

/**
 * Returns the first column or row of the picture that the thumbnail shows,
 * where it goes in the view, and how many of them show.
 */
function getPartSpan(
  scrolled: number,
  picture: number,
  view: number,
): [number, number, number] {
  const first = picture <= view ? 0 : getFirstShown(scrolled, picture, view);
  const start = Math.max(0, first);
  const target = start - first;
  // The view is at least 36 pixels, wider than the strip, and the first
  // column or row shown lies in the picture.
  return [start, target, Math.min(picture - start, view - target)];
}

/**
 * Returns the first column or row that the thumbnail shows of a picture
 * that is larger than its view: the main view's first one, but not beyond
 * the picture's end. A negative number counts the strip before the picture.
 */
function getFirstShown(
  scrolled: number,
  picture: number,
  view: number,
): number {
  const mainFirst = scrolled > 0 ? scrolled : -PICTURE_MARGIN;
  return Math.min(mainFirst, picture - view);
}

/**
 * Returns where the thumbnail window shows and how large it is, in pixels of
 * the page: where it was when it was hidden, or else where it shows first,
 * see FIRST_PLACE. The picture's first pixel lies at the given place of the
 * page when the picture is not scrolled.
 *
 * Measured in Windows 95 Paint: hidden and shown again, the window comes
 * back at its place in its size (220 by 180 pixels at (75, 56)), also
 * after Paint's window was moved. The first time, it is 120 by 120
 * pixels.
 *
 * Where it was is kept where it can be reached on the page, see
 * fitThumbnailWindow().
 */
export function getThumbnailWindow(
  kept: Box | undefined,
  picture: Point,
  page: PageRoom,
): Box {
  if (kept) {
    return fitThumbnailWindow(kept, page);
  }

  return {
    x: picture.x + FIRST_PLACE.x,
    y: picture.y + FIRST_PLACE.y,
    ...THUMBNAIL_FIRST_SIZE,
  };
}

/**
 * Returns where the thumbnail window shows on a page of the given size: at
 * the given place, or moved by the least amount so that its title bar and
 * its close button can be reached, as the floating tool box and colour box
 * are, see fitFloatingWindow(). Its title bar and close button lie where
 * theirs do.
 *
 * Measured in Windows 95 Paint: the window keeps its place on the screen
 * when Paint's window moves. The application's own rule, not measured: the
 * screen of Windows 95 does not shrink, while the page can become smaller
 * than the place of the window, which could then not be reached.
 */
export function fitThumbnailWindow(box: Box, page: PageRoom): Box {
  return fitFloatingWindow(box, page);
}

/**
 * Where the thumbnail window was put, and where it shows instead on a page
 * too small for that place, see fitThumbnailWindow().
 */
export interface ThumbnailPlaces {
  own: Point;
  shown: Point;
}

/**
 * Returns the place the thumbnail window was put at, for a window that now
 * lies at the given place: its own place while it still lies where it was
 * moved to on a small page, so that it goes back there when the page grows
 * again and is shown there the next time, or else the place it was moved
 * to since.
 *
 * The application's own rule, not measured: the floating tool box and
 * colour box do the same.
 */
export function getOwnThumbnailPlace(
  position: Point,
  places: ThumbnailPlaces | undefined,
): Point {
  return places?.shown.x === position.x && places.shown.y === position.y
    ? { ...places.own }
    : { ...position };
}

/**
 * Returns where the frame of the thumbnail window is taken hold of at the
 * given pixel of the window, counted from its upper left corner: at one of
 * its sides or corners. Returns nothing inside the frame.
 *
 * Measured in Windows 95 Paint, window (5, 8) to (361, 240): the sizing
 * pointers show on the frame's 4 pixels and nowhere else (the columns 5 to
 * 8 and the rows 8 to 11, not 4, 9, 7 or 12, nor the title bar or the
 * view). The diagonal one shows along the left side down to row 26 (18 rows
 * below the window's first one), the left-right one from row 28 on; along
 * the top it shows at the columns 9 and 20, the up-down one from column 24
 * (19 columns from the window's first one) on. The other corners were not
 * measured but on the last pixel of the lower right one.
 */
export function hitThumbnailFrame(
  point: Point,
  size: Size,
): FrameHandle | undefined {
  return hitSizingFrame(point, size, CORNER_LENGTH);
}

/**
 * Returns the thumbnail window after its frame was dragged by the given
 * number of pixels at the given handle.
 *
 * Measured in Windows 95 Paint: the window changes its size while it is
 * dragged. A side moves alone (the left one of a window at (5, 8), 357 by
 * 233 pixels, by 30 pixels: (35, 8), 327 by 233 pixels; then the top one by
 * 20 pixels: (35, 28), 327 by 213 pixels), a corner moves the two sides it
 * joins (the lower right one by (60, 40): 180 by 160 pixels from 120 by 120).
 * The window does not become smaller than 64 by 64 pixels.
 */
export function resizeThumbnailWindow(
  box: Box,
  handle: FrameHandle,
  by: Point,
): Box {
  return resizeByFrame(box, handle, by, THUMBNAIL_MIN_SIZE);
}

/**
 * How many pixels the sunken edge around the thumbnail's view is wide.
 */
const SUNKEN_EDGE_WIDTH = 2;

/**
 * Returns whether a press of the right button at the given point of the
 * page opens the menu of the floating thumbnail window, given the box of
 * its sunken edge on the page (the edge included): only inside the edge.
 *
 * Measured in Windows 95 Paint, the window at (75, 56), 120 by 120 pixels,
 * its sunken edge on the columns 79, 80, 189 and 190 and the rows 76, 77,
 * 170 and 171: the right button on both pixels of the edge at every side
 * ((79, 120), (80, 120), (120, 76), (120, 77), (190, 120), (189, 120),
 * (120, 171), (120, 170)) and on its eight corner pixels ((79, 76),
 * (80, 77), (190, 76), (189, 77), (79, 171), (80, 170), (190, 171),
 * (189, 170)) opened no menu, only the window's title turned active; on the
 * first pixel inside the edge at every side ((81, 120), (120, 78),
 * (188, 120), (120, 169)) and further in it opened the menu. Not measured:
 * the docked window, see onContextMenu().
 */
export function opensThumbnailMenu(point: Point, edge: Box): boolean {
  const inside = (at: number, start: number, length: number): boolean =>
    at >= start + SUNKEN_EDGE_WIDTH && at < start + length - SUNKEN_EDGE_WIDTH;
  return (
    inside(point.x, edge.x, edge.width) && inside(point.y, edge.y, edge.height)
  );
}
