import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { TextContext } from '../models/text-context';

/**
 * The size of the Fonts window in pixels, its frame included.
 *
 * Measured in Windows 95 Paint: 343 by 51 pixels.
 */
export const FONTS_WINDOW_SIZE: Readonly<Size> = { width: 343, height: 51 };

/**
 * How far above the first row of a box the Fonts window goes when it is in
 * the box's way, in pixels.
 */
const GAP_ABOVE_BOX = 55;

/**
 * Returns whether the Fonts window at the given place covers a pixel of the
 * box. Both are given in pixels of the screen.
 */
function coversBox({ x, y }: Point, box: Box): boolean {
  const { width, height } = FONTS_WINDOW_SIZE;
  return (
    box.x < x + width &&
    x < box.x + box.width &&
    box.y < y + height &&
    y < box.y + box.height
  );
}

/**
 * Returns where the Fonts window shows for a box that opens, given where it
 * was last and where the box lies, both in pixels of the screen.
 *
 * Measured in Windows 95 Paint: the window stays where it was, also where
 * the user dragged it, unless it covers a pixel of the box (the box's frame
 * does not count). Then it goes up until its first row lies 55 pixels above
 * the box's first row, and keeps its column. With the window at (145, 142),
 * 343 by 51 pixels, boxes whose first row lay on the screen's rows 193 to
 * 196 left it there, one at row 192 moved it to row 137; with the window at
 * row 92, a box whose first column was the window's last one, 487, moved
 * it, one at 488 did not. It never goes back down by itself. A box at the
 * picture's first row put it 8 pixels above the screen; for the next box,
 * which did not lie in its way, it showed at the screen's first row.
 *
 * The application's own: the visible part of the page stands in for the
 * screen, and `top` is its first row, 0 where the page has not scrolled.
 */
export function getFontsWindowPlace(last: Point, box: Box, top = 0): Point {
  const shown = { x: last.x, y: Math.max(top, last.y) };
  if (!coversBox(shown, box)) {
    return shown;
  }

  return { x: shown.x, y: box.y - GAP_ABOVE_BOX };
}

/**
 * Where the Fonts window lies first, relative to the application's upper
 * left corner.
 *
 * Measured in Windows 95 Paint: its frame at (15, 15) from the corner of
 * Paint's window, whatever the window's size and place when the Fonts
 * window shows first (6 readings: maximized, 275 by 400 pixels at (300,
 * 150), (650, 300) and (-30, -18), and at (200, 100) and (420, 60)), not
 * kept on the screen there, also where it lies partly above it (at -3 for
 * the window at (-30, -18)). Paint's window has its corner 4 pixels left
 * of and 22 above the application's, see getPaintWindowBox(), so the
 * measured place is (11, -7) from the application's corner, 7 rows above
 * its box.
 *
 * The application's own: Windows 95 Paint does not keep the first place
 * from going above anything, but the application has no title bar for the
 * window to lie over, so the window opens at the application's top edge
 * instead, at (11, 0) from its corner. On the application's own page that
 * is the page's first row, which every place of the window is kept below,
 * see getFontsWindowPlace(); on a page that embeds the application, the
 * window does not cover the page above it.
 *
 * Measured in Windows 95 Paint as well: the first place does not follow
 * the picture. With Paint's window at (100, 60), the Fonts window opened
 * at (115, 75) with all bars docked, with the tool box, the colour box,
 * both or the status bar hidden, with the tool box floating or docked at
 * the right and with the colour box docked at the top, while the picture
 * began 57 columns further left without the tool box docked at the left
 * and 49 rows lower with the colour box at the top (17 readings: 6 states
 * each twice, the tool box at the right and the colour box at the top
 * each twice, both at once once). The colour box does not dock at the
 * left.
 */
const FIRST_PLACE: Readonly<Point> = { x: 11, y: 0 };

/**
 * Returns whether the Fonts window at the given place lies completely left
 * of, right of or below the visible part of the page. (A window above it
 * comes back to its first row, see getFontsWindowPlace().)
 */
function isOffPage({ x, y }: Point, page: Box): boolean {
  return (
    x + FONTS_WINDOW_SIZE.width <= page.x ||
    x >= page.x + page.width ||
    y >= page.y + page.height
  );
}

/**
 * Moves the Fonts window out of the way of the box that has just been made,
 * see getFontsWindowPlace(). The picture's first pixel and the
 * application's upper left corner lie at the given places, and the page
 * shows the given box, all in the pixels that the window is placed in, see
 * getWindowFrame(): on a page that has scrolled, the visible part does not
 * begin at (0, 0) there. The visible part is the application's part of the
 * browser's view, see getAppRoom(): the whole view on the application's own
 * page.
 *
 * Measured in Windows 95 Paint: the window moves also while it is hidden.
 * With Text Toolbar off and the window at the screen's row 92, a box at the
 * picture's (100, 10), 57 rows below the screen's top, moved it to row 2,
 * and View > Text Toolbar then showed it there.
 *
 * Not measured, for the page only: Windows 95 has the whole screen around
 * Paint, the page has nothing around it. A window that was dragged off the
 * visible part of the page, or that the page left behind when it became
 * smaller or scrolled, goes back to its first place for the next box, so
 * that it can be reached again. Not handled: where the application's
 * corner itself lies left of, right of or below the visible part, the
 * first place lies out of view as well, until the page is scrolled; only
 * its row is kept below the visible part's first row.
 */
export function moveFontsWindowForBox(
  text: TextContext,
  { picture, app }: { picture: Point; app: Point },
  page: Box,
): void {
  const first = { x: app.x + FIRST_PLACE.x, y: app.y + FIRST_PLACE.y };
  const kept = text.fontsWindow;
  const last = kept && !isOffPage(kept, page) ? kept : first;
  const box = {
    x: picture.x + (text.x ?? 0),
    y: picture.y + (text.y ?? 0),
    width: text.width ?? 0,
    height: text.height ?? 0,
  };
  text.fontsWindow = getFontsWindowPlace(last, box, page.y);
}
