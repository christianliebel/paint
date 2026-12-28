import type { Point } from '../models/point';

/**
 * Returns the first column of a menu of the menu bar that opens below a
 * title whose first column is given: below the title, or moved to the left
 * so that its last column is the page's last one.
 *
 * Measured in Windows 95 Paint, with Paint's window at the right of the
 * screen of 800 pixels: Image's menu, 183 pixels wide, below the title at
 * 622, lay at 617..799; Help's, 105 wide, below the title at 711, at
 * 695..799; the other menus lay at their titles.
 *
 * A title that begins left of the screen gave a menu at the screen's first
 * column: with the window at -90, File, Edit and View at 0, their titles at
 * -86, -58 and -28.
 *
 * The page's edge stands for the screen's edge: a menu leaves the box of the
 * application as one of Windows 95 leaves Paint's window. Not measured: a
 * menu wider than the screen, which begins at the page's first column here.
 */
export function getMenuBarMenuLeft(
  titleLeft: number,
  width: number,
  pageWidth: number,
): number {
  return Math.max(0, Math.min(titleLeft, pageWidth - width));
}

/**
 * Returns the first column of a sub menu that begins at the given column
 * when it opens to the right of its menu, see the sub menu's style: there,
 * or to the left of its menu where it would reach past the page's last
 * column.
 *
 * Measured in Windows 95 Paint: to the right, the sub menu of View > Zoom
 * begins 5 columns left of the View menu's last column (menu 62..203, sub
 * menu 198..378). With Paint's window at the right of the screen of 800
 * pixels it opened to the left instead: View's menu began at 587, the sub
 * menu, 181 pixels wide, lay at 409..589, its last column 2 right of the
 * menu's first one, so that it covered the menu's first 3 columns. Its top
 * is the same either way.
 *
 * Measured as well: it opens to the left exactly when its last column
 * would lie past the screen's last one (last column 799 still to the
 * right, one column more to the left; 2 of 2 on each side). Not measured,
 * as a screen of 800 columns cannot show it: a page too narrow for it on
 * either side of its menu. There it is moved to the left from the right
 * side until it ends at the page's last column, so that all of its
 * entries can be reached, but not before the page's first column.
 */
export function getSubMenuLeft(
  rightLeft: number,
  width: number,
  menuLeft: number,
  pageWidth: number,
): number {
  if (rightLeft + width <= pageWidth) {
    return rightLeft;
  }
  const left = menuLeft + 3 - width;
  return left >= 0 ? left : Math.max(0, pageWidth - width);
}

/**
 * The rows of a title of the menu bar or of an entry that opens a sub
 * menu: its first row and the row below its last one.
 */
interface Rows {
  top: number;
  bottom: number;
}

/**
 * Returns the first row of a menu of the menu bar, of the given height,
 * that opens at the given title, and whether it covers the title.
 *
 * Measured in Windows 95 Paint, 27 menus with Paint's window at rows 230
 * to 522 of a screen of 600, the same by keys and by the mouse: the menu
 * opens below the title (its highlight's lower edge) where it fits above
 * the screen's lower edge, else above the title, its last row the one
 * above the title's highlight, where it fits below the screen's upper
 * edge, else it is pushed up to end at the screen's last row and covers
 * the title. The limit is the screen, not the task bar. No scroll arrows.
 *
 * Not measured: a menu higher than the screen, which begins at the page's
 * first row here.
 */
export function getMenuBarMenuTop(
  title: Rows,
  height: number,
  pageHeight: number,
): { top: number; covers: boolean } {
  if (title.bottom + height <= pageHeight) {
    return { top: title.bottom, covers: false };
  }
  if (title.top - height >= 0) {
    return { top: title.top - height, covers: false };
  }
  return { top: Math.max(0, pageHeight - height), covers: true };
}

/**
 * Returns the first column of a menu of the menu bar that covers its
 * title, see getMenuBarMenuTop(), and was opened by the pointer: beside
 * the title, to its right where it fits, else to its left.
 *
 * Measured in Windows 95 Paint, 9 readings of File (218 pixels wide, its
 * title from 4 to 32 of Paint's window) with the menu pushed up: opened by
 * a click it begins at the title's right edge, at 32, 557, 562 and 582 of
 * the screen with the window at 0, 525, 530 and 550, whatever column of
 * the title was clicked, and ends at the title's left edge where it would
 * not fit so, at 337, 346 and 386 with the window at 551, 560 and 600.
 * Opened by keys it covers the title, see getMenuBarMenuLeft().
 *
 * Not measured: the page's first column, which a menu left of its title
 * does not begin before here.
 */
export function getMenuBesideTitleLeft(
  title: { left: number; right: number },
  width: number,
  pageWidth: number,
): number {
  if (title.right + width <= pageWidth) {
    return title.right;
  }
  return Math.max(0, title.left - width);
}

/**
 * Returns the first row of a sub menu of the given height that opens at
 * the given entry: 3 rows above the entry where it fits above the page's
 * lower edge, else flipped up to end 3 rows below the entry.
 *
 * Measured in Windows 95 Paint, 11 readings of View > Zoom (100 rows high)
 * on a screen of 600: the entry at rows 503 to 519 gave the sub menu at
 * 500 to 599; at 504 to 520 it was flipped up to 424 to 523, at 534 to 550
 * to 454 to 553, by keys and by clicks alike; at the right edge it was
 * flipped up and opened to the left at once.
 *
 * Not measured, as a screen of 600 rows cannot show it: a page too low for
 * the sub menu either way, where it ends at the page's last row here, not
 * before its first one.
 */
export function getSubMenuTop(
  entry: Rows,
  height: number,
  pageHeight: number,
): number {
  const below = entry.top - 3;
  if (below + height <= pageHeight) {
    return below;
  }
  const above = entry.bottom + 3 - height;
  return above >= 0 ? above : Math.max(0, pageHeight - height);
}

/**
 * Where a menu lies, in pixels of the browser's view, see getMenuMargin().
 */
export interface MenuOnPage {
  /** The menu's first column and row where it opens. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** For a menu of the menu bar, its title. */
  title?: Rows & { left: number; right: number };
  /** For a sub menu, the first column of its menu and its entry's rows. */
  menuLeft?: number;
  entry?: Rows;
  /** Whether a menu of the menu bar was opened by the pointer. */
  byPointer?: boolean;
  /** The size of the browser's view. */
  pageWidth: number;
  pageHeight: number;
  /**
   * How many pixels of the view one pixel of the menu takes, below 1 or
   * above where a page shrinks or enlarges the application.
   */
  scale: number;
}

/**
 * Returns the margins, in the menu's own pixels, that move a menu of the
 * menu bar or a sub menu to where the functions above place it. The places
 * are found in the menu's own pixels, in which the measured distances hold.
 */
export function getMenuMargin(menu: MenuOnPage): Point {
  const toOwn = (pixels: number): number => pixels / menu.scale;
  const left = toOwn(menu.left);
  const top = toOwn(menu.top);
  const width = toOwn(menu.width);
  const height = toOwn(menu.height);
  const pageWidth = toOwn(menu.pageWidth);
  const pageHeight = toOwn(menu.pageHeight);
  if (menu.menuLeft !== undefined) {
    const entry = menu.entry && {
      top: toOwn(menu.entry.top),
      bottom: toOwn(menu.entry.bottom),
    };
    return {
      x: getSubMenuLeft(left, width, toOwn(menu.menuLeft), pageWidth) - left,
      y: entry ? getSubMenuTop(entry, height, pageHeight) - top : 0,
    };
  }
  const title = menu.title && {
    left: toOwn(menu.title.left),
    right: toOwn(menu.title.right),
    top: toOwn(menu.title.top),
    bottom: toOwn(menu.title.bottom),
  };
  const place = title
    ? getMenuBarMenuTop(title, height, pageHeight)
    : { top, covers: false };
  const fittedLeft =
    title && place.covers && menu.byPointer
      ? getMenuBesideTitleLeft(title, width, pageWidth)
      : getMenuBarMenuLeft(left, width, pageWidth);
  return { x: fittedLeft - left, y: place.top - top };
}

/**
 * Returns how many pixels of the browser's view one pixel of an element
 * takes, from its width in the view and its own width (its computed width,
 * which the browser rounds to thousandths of a pixel): 1 where no transform
 * shrinks or enlarges it, also when the two widths differ by that rounding.
 */
export function getScale(viewWidth: number, ownWidth: number): number {
  if (!Number.isFinite(ownWidth) || ownWidth <= 0) {
    return 1;
  }
  return Math.round((viewWidth / ownWidth) * 1000) / 1000;
}

/**
 * Returns the pixels of the view by which a sub menu of the given place and
 * width moves to put its edge next to its entry (its first column, or its
 * last where it opens to the left of its menu) onto the nearest whole pixel
 * of the screen, at the given number of the screen's pixels to one of the
 * view; 0 where it stays.
 *
 * The browser draws that edge on the whole pixel anyway, but gives the
 * pointer in it to the sub menu only once the edge lies there. The drawing
 * wins: the sub menu stays where the move would draw its other edge one
 * pixel off, and where a pixel of the view takes a part of a screen's
 * pixel (a ratio such as 1.25), as the browser then draws the frames of a
 * moved sub menu otherwise.
 */
export function getSubMenuShiftToScreenPixels(
  left: number,
  width: number,
  ratio: number,
  opensLeft: boolean,
): number {
  if (!Number.isInteger(ratio)) {
    return 0;
  }
  const right = left + width;
  const [edge, other] = opensLeft ? [right, left] : [left, right];
  const toScreen = (x: number): number => Math.round(x * ratio);
  const shift = toScreen(edge) / ratio - edge;
  return toScreen(other + shift) === toScreen(other) ? shift : 0;
}
