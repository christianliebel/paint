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
 * Not measured: where exactly it begins to open to the left (here as soon
 * as its last column would lie past the page's last one), and a page too
 * narrow for it on either side of its menu. There it is moved to the left
 * from the right side until it ends at the page's last column, so that all
 * of its entries can be reached, but not before the page's first column.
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
 * Where a menu lies, in pixels of the browser's view, see getMenuMargin().
 */
export interface MenuOnPage {
  /** The menu's first column where it opens. */
  left: number;
  width: number;
  /** For a sub menu, the first column of its menu. */
  menuLeft?: number;
  /** The width of the browser's view. */
  pageWidth: number;
  /**
   * How many pixels of the view one pixel of the menu takes, below 1 or
   * above where a page shrinks or enlarges the application.
   */
  scale: number;
}

/**
 * Returns the margin, in the menu's own pixels, that moves a menu of the
 * menu bar or a sub menu to where getMenuBarMenuLeft() or getSubMenuLeft()
 * place it. The places are found in the menu's own pixels, in which the
 * measured distances hold.
 */
export function getMenuMargin(menu: MenuOnPage): number {
  const toOwn = (pixels: number): number => pixels / menu.scale;
  const left = toOwn(menu.left);
  const width = toOwn(menu.width);
  const pageWidth = toOwn(menu.pageWidth);
  const fitted =
    menu.menuLeft === undefined
      ? getMenuBarMenuLeft(left, width, pageWidth)
      : getSubMenuLeft(left, width, toOwn(menu.menuLeft), pageWidth);
  return fitted - left;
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
