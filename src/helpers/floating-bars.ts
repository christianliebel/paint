import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';

/**
 * The two bars that can float: the tool box and the colour box.
 */
export type Bar = 'toolBox' | 'colorBox';

/**
 * Where a bar is: docked at its edge of the window, the given number of
 * pixels after its first place (down for the tool box, right for the colour
 * box), or floating in its own window with the window's upper left corner at
 * the given place, in pixels of the page.
 */
export type BarPlace =
  { docked: true; offset: number } | { docked: false; x: number; y: number };

/**
 * Returns the key of the view's state that says where the bar is.
 */
export function getBarPlaceKey(bar: Bar): `${Bar}Place` {
  return `${bar}Place`;
}

/**
 * Where both bars are at the start: docked at their first places.
 */
export const FIRST_BAR_PLACE: Readonly<BarPlace> = { docked: true, offset: 0 };

/**
 * The size of a bar's outline while it is docked.
 *
 * Measured in Windows 95 Paint: the outline that shows when the bar is
 * pressed at its first place is the box (3, 43) to (61, 313) of the screen
 * for the tool box, 59 by 271 pixels, and (3, 495) to (259, 543) for the
 * colour box, 257 by 49 pixels.
 */
export const BAR_SIZE: Readonly<Record<Bar, Readonly<Size>>> = {
  toolBox: { width: 59, height: 271 },
  colorBox: { width: 257, height: 49 },
};

/**
 * How much larger a bar's floating window is than its docked outline, on
 * each side.
 *
 * Measured in Windows 95 Paint: the window's frame of 4 pixels and its title
 * bar of 15 rows lie around the bar, which keeps its place. Pressed at
 * (4, 200) and released at (300, 300), the tool box's outline (3, 43) to
 * (61, 313) moved by (296, 100) to (299, 143) to (357, 413), and its window
 * lay at (296, 124) to (360, 416), 65 by 293 pixels; the colour box pressed
 * at (100, 500) and released at (300, 300) floated at (200, 276) to
 * (462, 346), 263 by 71 pixels.
 */
const WINDOW_FRAME = { left: 3, top: 19, right: 3, bottom: 3 };

/**
 * How far into its dock the line lies that a floating bar's outline must
 * reach to dock: from the left edge of the tool box's first outline, from
 * the bottom edge of the colour box's.
 *
 * Measured in Windows 95 Paint: dragged by its title towards the left edge,
 * the tool box's outline turned thin when its left edge was at column 5 or
 * further left and stayed thick at column 6; the first outline's left edge
 * is column 3. The colour box's outline turned thin when it covered row 545
 * (bottom at 545 or top at 545) and stayed thick with its bottom at 543 or
 * its top at 547; the first outline's bottom edge is row 543.
 */
const DOCK_LINE = 2;

/**
 * Returns the outline of a docked bar, given where its dock begins: the
 * upper left corner of the picture's area with the tool box's column for the
 * tool box, the upper left corner of the colour box's row for the colour
 * box.
 *
 * Measured in Windows 95 Paint: the line of grey and white at the top of the
 * tool box's column lies on rows 42 and 43 from column 4, the outline at the
 * first place begins one column left of it and one row below its first row,
 * at (3, 43). The colour box's row begins with the same line at row 494, its
 * outline at (3, 495). A bar docked further along its edge keeps the other
 * coordinate.
 */
export function getDockedOutline(bar: Bar, dock: Point, offset: number): Box {
  const along = bar === 'toolBox' ? { x: 0, y: offset } : { x: offset, y: 0 };
  return {
    x: dock.x - 1 + along.x,
    y: dock.y + 1 + along.y,
    ...BAR_SIZE[bar],
  };
}

/**
 * Returns the box of the floating window that holds a bar with the given
 * outline, see WINDOW_FRAME.
 */
export function getFloatingWindow({ x, y, width, height }: Box): Box {
  return {
    x: x - WINDOW_FRAME.left,
    y: y - WINDOW_FRAME.top,
    width: width + WINDOW_FRAME.left + WINDOW_FRAME.right,
    height: height + WINDOW_FRAME.top + WINDOW_FRAME.bottom,
  };
}

/**
 * Returns whether a press of the left button at the given point takes a
 * docked bar off its place, the point counted from the upper left corner of
 * the bar's outline. A press on a control of the bar (a tool, the options
 * box, a colour, the two current colours) does not, see the elements.
 *
 * Measured in Windows 95 Paint, the tool box at its first place: the press
 * took it at the columns 4 to 59 and the rows 44 to 314 of the screen, and
 * not at the columns 3, 60, 61 and 62 or the rows 42, 43 and 315 to 320;
 * its outline begins at (3, 43). The colour box: at the columns 4 to 260 and
 * the rows 497 to 542, and not at the columns 2, 3, 261 and 262 or the rows
 * 495, 496 and 543; its outline begins at (3, 495).
 */
export function isInBarDragArea(bar: Bar, { x, y }: Point): boolean {
  if (bar === 'toolBox') {
    return x >= 1 && x <= 56 && y >= 1 && y <= 271;
  }
  return x >= 1 && x <= 257 && y >= 2 && y <= 47;
}

/**
 * Where a drag of a bar began: the bar, where its dock begins (see
 * getDockedOutline()), where the bar was and where the pointer was pressed,
 * in pixels of the page.
 */
export interface BarDragStart {
  bar: Bar;
  dock: Point;
  place: BarPlace;
  pointer: Point;
}

/**
 * The outline that shows while a bar is dragged: thin and of the docked
 * bar's size where the release docks the bar, thick and of the floating
 * window's size where the release makes it float.
 */
export interface BarOutline {
  box: Box;
  docks: boolean;
}

/**
 * Returns the outline of a bar that is dragged, for the pointer at the given
 * place. With `floatOnly` (the Ctrl key held) the bar does not dock.
 *
 * Measured in Windows 95 Paint:
 * - The outline shows at the press and keeps its place relative to the
 *   pointer.
 * - From a docked bar, the outline is thin while it overlaps the bar's own
 *   place, taken here as its outline one row higher: the tool box moved
 *   right by 58 pixels showed a thin outline, by 59 a thick one; moved down
 *   by 270 a thick one; the colour box moved up by 48 a thin one, by 50 a
 *   thick one. The thick outline is the window around the thin one, see
 *   getFloatingWindow().
 * - From a floating bar dragged by its title, the thick outline is the
 *   window moved with the pointer, and the thin one lies 3 columns inside
 *   the window's left edge and one row below the pointer: the tool box with
 *   the pointer at (26, 135) showed (5, 136) to (63, 406), the colour box
 *   with the pointer at (300, 496) showed (203, 497) to (459, 545). It is
 *   thin where it reaches the line of the missing bar, see DOCK_LINE.
 * - Ctrl held while the button is held made the outline thick, and the
 *   release made the bar float.
 */
export function getBarOutline(
  { bar, dock, place, pointer }: BarDragStart,
  now: Point,
  floatOnly: boolean,
): BarOutline {
  const move = { x: now.x - pointer.x, y: now.y - pointer.y };
  if (place.docked) {
    const outline = getDockedOutline(bar, dock, place.offset);
    const box = { ...outline, x: outline.x + move.x, y: outline.y + move.y };
    const own = { ...outline, y: outline.y - 1 };
    return !floatOnly && overlaps(box, own)
      ? { box, docks: true }
      : { box: getFloatingWindow(box), docks: false };
  }

  const window = {
    ...getFloatingWindow({ x: 0, y: 0, ...BAR_SIZE[bar] }),
    x: place.x + move.x,
    y: place.y + move.y,
  };
  const box = {
    x: window.x + WINDOW_FRAME.left,
    y: now.y + 1,
    ...BAR_SIZE[bar],
  };
  return !floatOnly && reachesDock(bar, box, getDockedOutline(bar, dock, 0))
    ? { box, docks: true }
    : { box: window, docks: false };
}

/**
 * Returns where a bar is after the release of a drag that showed the given
 * outline: floating where the thick outline was, or docked where the thin
 * one was along the bar's edge, at the given dock (see getDockedOutline()).
 * A docked bar keeps within its dock: `room` is how many pixels the dock
 * has along its edge.
 *
 * Measured in Windows 95 Paint: the tool box released with the thin outline
 * at (5, 136) docked with its outline at (3, 136), the colour box released
 * with the outline at (203, 497) docked with it at (203, 495). A docked bar
 * dragged before its first place docked at its first place: the tool box
 * with the outline at row 36, the colour box with its outline 200 pixels
 * left of its first place. Not measured: how far along its edge a bar can
 * dock; here it stays within the room of its dock.
 */
export function getReleasedBarPlace(
  bar: Bar,
  dock: Point,
  room: number,
  { box, docks }: BarOutline,
): BarPlace {
  if (!docks) {
    return { docked: false, x: box.x, y: box.y };
  }

  const first = getDockedOutline(bar, dock, 0);
  const [offset, length] =
    bar === 'toolBox'
      ? [box.y - first.y, BAR_SIZE.toolBox.height]
      : [box.x - first.x, BAR_SIZE.colorBox.width];
  return {
    docked: true,
    offset: Math.max(0, Math.min(offset, room - length)),
  };
}

/**
 * Returns whether the thin outline of a floating bar reaches the line of
 * the bar's dock, see DOCK_LINE.
 */
function reachesDock(bar: Bar, box: Box, first: Box): boolean {
  if (bar === 'toolBox') {
    const line = first.x + DOCK_LINE;
    return box.x <= line && box.x + box.width > line;
  }
  const line = first.y + first.height - 1 + DOCK_LINE;
  return box.y <= line && box.y + box.height > line;
}

/**
 * Returns whether two boxes have a pixel in common.
 */
function overlaps(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}
