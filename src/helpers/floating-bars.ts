import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { PageRoom } from './page-edge';

/**
 * The two bars that can float: the tool box and the colour box.
 */
export type Bar = 'toolBox' | 'colorBox';

/**
 * The edges of the window where a bar can dock.
 */
export type DockSide = 'left' | 'right' | 'top' | 'bottom';

/**
 * Where each bar can dock: at its first place and at the other side.
 *
 * Measured in Windows 95 Paint: the tool box docks at the left and the right
 * edge only, the colour box at the bottom and the top only; dragged anywhere
 * else, the outline stays the thick one of the window and the release makes
 * the bar float. So two bars never share a side.
 */
export const BAR_SIDES: Readonly<Record<Bar, readonly [DockSide, DockSide]>> = {
  toolBox: ['left', 'right'],
  colorBox: ['bottom', 'top'],
};

/**
 * Where a bar is: docked at a side of the window, the given number of
 * pixels after its first place along that side (down for the tool box,
 * right for the colour box), or floating in its own window with the
 * window's upper left corner at the given place, in pixels of the page.
 */
export type BarPlace =
  | { docked: true; side: DockSide; offset: number }
  | { docked: false; x: number; y: number };

/**
 * Returns the key of the view's state that says where the bar is.
 */
export function getBarPlaceKey(bar: Bar): `${Bar}Place` {
  return `${bar}Place`;
}

/**
 * Where the bars are at the start: docked at their first places, the tool
 * box at the left, the colour box at the bottom.
 */
export const FIRST_BAR_PLACES: Readonly<Record<Bar, Readonly<BarPlace>>> = {
  toolBox: { docked: true, side: 'left', offset: 0 },
  colorBox: { docked: true, side: 'bottom', offset: 0 },
};

/**
 * Returns the bar that docks at the given side, see BAR_SIDES.
 */
export function getBarOfSide(side: DockSide): Bar {
  return BAR_SIDES.toolBox.includes(side) ? 'toolBox' : 'colorBox';
}

/**
 * The size of a bar's outline while it is docked.
 *
 * Measured in Windows 95 Paint: the outline that shows when the bar is
 * pressed at its first place is the box (3, 43) to (61, 313) of the screen
 * for the tool box, 59 by 271 pixels, and (3, 495) to (259, 543) for the
 * colour box, 257 by 49 pixels. The same sizes at the other sides.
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
 * Where a dock of a bar begins and how many pixels it has along its edge,
 * in pixels of the page. Where it begins: the upper left corner of the tool
 * box's column for the left and the right side, the upper left corner of the
 * colour box's row for the bottom and the top, see getDockedOutline().
 */
export interface Dock {
  corner: Point;
  room: number;
}

/**
 * The docks of both bars at all four sides, see Dock.
 */
export type BarDocks = Readonly<Record<DockSide, Readonly<Dock>>>;

/**
 * Returns whether the bar at the given side lies along a vertical edge.
 */
function isVertical(side: DockSide): boolean {
  return side === 'left' || side === 'right';
}

/**
 * Returns the outline of a docked bar at the given side, given where its
 * dock begins.
 *
 * Measured in Windows 95 Paint, on the screen of 800 by 600 pixels:
 * - Left: the line of grey and white at the top of the tool box's column
 *   lies on rows 42 and 43 from column 4, the outline at the first place
 *   begins one column left of it and one row below its first row, at
 *   (3, 43). Below the colour box docked at the top, the line lies on rows
 *   91 and 92 and the outline begins at (3, 92).
 * - Right: everything of the tool box is the left one moved right by 735
 *   columns, the width of the picture's area, and so is its outline, which
 *   begins at (738, 43). (Only the lines at the top and at the bottom lie
 *   one column further, see the layout.)
 * - Bottom: the colour box's row begins at row 494 (silver there, white on
 *   row 495), its outline at (3, 495).
 * - Top: the colour box lies between the menu bar and the picture, its row
 *   beginning with the line on rows 42 and 43 and its content the bottom
 *   one's moved up by 452 rows; its outline begins at (3, 43).
 * A bar docked further along its edge keeps the other coordinate.
 */
export function getDockedOutline(
  side: DockSide,
  corner: Point,
  offset: number,
): Box {
  const along = isVertical(side) ? { x: 0, y: offset } : { x: offset, y: 0 };
  return {
    x: corner.x - 1 + along.x,
    y: corner.y + 1 + along.y,
    ...BAR_SIZE[getBarOfSide(side)],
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
 * docked bar at the given side off its place, the point counted from the
 * upper left corner of the bar's outline. A press on a control of the bar
 * (a tool, the options box, a colour, the two current colours) does not,
 * see the elements.
 *
 * Measured in Windows 95 Paint:
 * - The tool box at its first place at the left: the press took it at the
 *   columns 4 to 59 and the rows 44 to 314 of the screen, and not at the
 *   columns 3, 60, 61 and 62 or the rows 42, 43 and 315 to 320; its outline
 *   begins at (3, 43): the columns +1 to +56, the rows +1 to +271.
 * - The tool box docked at the right, its outline at (738, 43): at the
 *   columns 740 to 795 and not at 739, 796 and 797 (on row 200), at the rows
 *   44 to 314 and not at 43 and 315 (at column 741): the columns +2 to +57.
 * - The colour box at its first place at the bottom: at the columns 4 to 260
 *   and the rows 497 to 542, and not at the columns 2, 3, 261 and 262 or the
 *   rows 495, 496 and 543; its outline begins at (3, 495): the rows +2 to
 *   +47.
 * - The colour box docked at the top, its outline at (3, 43): at the columns
 *   4 to 260 and not at 2, 3, 261 and 262 (on row 88), at the rows 44 to 89
 *   and not at 43, 90 and 91 (at column 100): the rows +1 to +46.
 */
export function isInBarDragArea(
  bar: Bar,
  side: DockSide,
  { x, y }: Point,
): boolean {
  if (bar === 'toolBox') {
    const first = side === 'right' ? 2 : 1;
    return x >= first && x <= first + 55 && y >= 1 && y <= 271;
  }
  const first = side === 'top' ? 1 : 2;
  return x >= 1 && x <= 257 && y >= first && y <= first + 45;
}

/**
 * Where a drag of a bar began: the bar, where the docks begin (see
 * getDockedOutline()), where the bar was and where the pointer was pressed,
 * in pixels of the page.
 */
export interface BarDragStart {
  bar: Bar;
  docks: BarDocks;
  place: BarPlace;
  pointer: Point;
}

/**
 * The outline that shows while a bar is dragged: thin and of the docked
 * bar's size where the release docks the bar at the given side, thick and
 * of the floating window's size where the release makes it float.
 */
export type BarOutline =
  { box: Box; docks: true; side: DockSide } | { box: Box; docks: false };

/**
 * A docked bar's own place, see getBarOutline(): how many rows above its
 * docked outline the place begins, and how many rows before the outline's
 * last one it ends.
 */
const OWN_PLACE: Readonly<Record<Bar, { above: number; short: number }>> = {
  toolBox: { above: 2, short: 1 },
  colorBox: { above: 0, short: 0 },
};

/**
 * Returns the outline of a bar that is dragged, for the pointer at the given
 * place. With `floatOnly` (the Ctrl key pressed during the drag) the bar
 * does not dock.
 *
 * Measured in Windows 95 Paint:
 * - The outline shows at the press and keeps its place relative to the
 *   pointer.
 * - From a docked bar, the outline is thin while it overlaps the bar's own
 *   place: for the tool box its outline from two rows above it to the row
 *   before its last one, for the colour box its outline itself. The tool
 *   box moved right by 58 pixels showed a thin outline, by 59 a thick one,
 *   and docked at the right moved left by 58 a thin one, by 59 a thick one;
 *   moved down by 269 a thin one, by 270 a thick one; moved straight up, a
 *   thin one while the outline's last row was at row 41 or lower, a thick
 *   one with it at row 40 or higher, whatever the pointer's row: pressed at
 *   (4, 312), the outline (3, 43) to (61, 313), thin with the last row at
 *   113, 53, 43 and 41, thick at 37, 33 and 23; pressed at (4, 300), thin
 *   with the pointer at row 28 (last row 41), thick at row 27 (last row
 *   40); pressed at (4, 310), thin at row 38, thick at row 37; docked at the
 *   right and pressed at (744, 310), the same: thin at row 38, thick at row
 *   37. The colour box moved up by 48 a thin one, by 49 and 50 a thick one,
 *   and docked at the top moved down by 48 a thin one, by 49 a thick one.
 *   The thick outline is the window around the thin one, see
 *   getFloatingWindow(). Elsewhere it is thin where it reaches the bar's
 *   other dock, see reachesDock().
 * - From a floating bar, the thick outline is the window moved with the
 *   pointer, and the thin one is the bar's place in that window, but its
 *   left edge at most one column and its top at most one row past the
 *   pointer. Pressed on the free area at (320, 412) of the Tools window at
 *   (296, 124) and moved to (20, 412), the thin outline lay at (-1, 143);
 *   pressed on its left frame at (297, 270) and moved to (2, 270), at
 *   (3, 143); on its top frame at (328, 125) and moved to (20, 125), at
 *   (-9, 126); dragged by its title with the pointer at (26, 135), at
 *   (5, 136), one row below the pointer on every row of the title. It is
 *   thin where it reaches one of the bar's docks, see reachesDock().
 * - Ctrl pressed while the button is held made the outline thick, and
 *   released thin again; the release with Ctrl held made the bar float.
 *   Ctrl held already at the press changed nothing.
 */
export function getBarOutline(
  { bar, docks, place, pointer }: BarDragStart,
  now: Point,
  floatOnly: boolean,
): BarOutline {
  const move = { x: now.x - pointer.x, y: now.y - pointer.y };
  let box: Box;
  let window: Box;
  let sides: readonly DockSide[] = BAR_SIDES[bar];
  if (place.docked) {
    const outline = getDockedOutline(
      place.side,
      docks[place.side].corner,
      place.offset,
    );
    box = { ...outline, x: outline.x + move.x, y: outline.y + move.y };
    window = getFloatingWindow(box);
    const { above, short } = OWN_PLACE[bar];
    const own = {
      ...outline,
      y: outline.y - above,
      height: outline.height + above - short,
    };
    if (!floatOnly && overlaps(box, own)) {
      return { box, docks: true, side: place.side };
    }
    sides = sides.filter((side) => side !== place.side);
  } else {
    window = {
      ...getFloatingWindow({ x: 0, y: 0, ...BAR_SIZE[bar] }),
      x: place.x + move.x,
      y: place.y + move.y,
    };
    box = {
      x: Math.min(window.x + WINDOW_FRAME.left, now.x + 1),
      y: Math.min(window.y + WINDOW_FRAME.top, now.y + 1),
      ...BAR_SIZE[bar],
    };
  }

  const side = sides.find((other) => reachesDock(other, box, docks[other]));
  return !floatOnly && side
    ? { box, docks: true, side }
    : { box: window, docks: false };
}

/**
 * Returns whether the thin outline of a bar reaches the dock at the given
 * side, so that a release docks it there.
 *
 * Measured in Windows 95 Paint, on the screen of 800 by 600 pixels:
 * - Left: the floating tool box's outline turned thin when its left edge
 *   was at column 5 or further left and stayed thick at column 6; the first
 *   outline's left edge is column 3. Dragged down along the edge, it was
 *   thin with its top at row 496 and thick with it at row 497: the dock's
 *   rows 42 to 495 (the line on the rows 494 and 495 below the tool box's
 *   column belongs to it here, see the layout) take the outline's top.
 * - Right: thin with its left edge at the columns 737 to 797, thick at 736
 *   and 798 (the screen's last columns are Paint's frame), from the docked
 *   bar and from the floating window's title alike; the right outline's
 *   left edge is column 738. Down along the edge as at the left.
 * - Bottom: thin while the outline overlaps the rows 544 to 546: thick with
 *   its bottom at row 543 or its top at row 547; the first outline's bottom
 *   edge is row 543.
 * - Top: thin with its top at row 43 or above, thick at 44, from the docked
 *   bar and from the floating window's title and free area alike; the top
 *   outline begins at row 43.
 * - The left edge from the bar docked at the right: thin with the
 *   outline's left edge at column 4 and 5, thick at 6 (one reading). From
 *   the floating tool box, the left edge reaches up to the screen's top:
 *   the outline was thin at every row from 95 up to 1 (2 of 2).
 * - Along the bottom to the right, the outline stayed thin with its left
 *   edge at column 603 and 699, its right part past the screen's last
 *   column (2 of 2).
 * Not measured: how far up the right edge; how far along the top edge (as
 * far as the screen's edge: no limit here).
 */
function reachesDock(
  side: DockSide,
  box: Box,
  { corner, room }: Dock,
): boolean {
  const first = getDockedOutline(side, corner, 0);
  const inRoom = box.y - first.y < room;
  if (side === 'left') {
    // The outline cannot lie wholly left of the line: the pointer stops at
    // the page's edge, see stopAtPageEdge().
    return box.x <= first.x + 2 && inRoom;
  }
  if (side === 'right') {
    return box.x >= first.x - 1 && box.x <= first.x + first.width && inRoom;
  }
  if (side === 'top') {
    return box.y <= first.y;
  }
  const bottom = first.y + first.height - 1;
  return box.y <= bottom + 3 && box.y + box.height - 1 >= bottom + 1;
}

/**
 * Returns where a bar is after the release of a drag that showed the given
 * outline: floating where the thick outline was, or docked where the thin
 * one was along the edge of its side, see getDockedOutline(). A docked bar
 * keeps within its dock, see fitDockedOffset().
 *
 * Measured in Windows 95 Paint: the tool box released with the thin outline
 * at (-1, 136) docked with its outline at (3, 136), the colour box released
 * with the outline at (203, 497) docked with it at (203, 495); released with
 * the outline at the right or at the top, they docked there, the colour box
 * at the top with its current colours at x 204 for the outline at x 203, and
 * moved along the top by -100 at x 104. A docked bar dragged before its
 * first place docked at its first place: the tool box with the outline at
 * row 36 at the left and at row -7 at the right, the colour box with its
 * outline 200 pixels left of its first place.
 */
export function getReleasedBarPlace(
  docks: BarDocks,
  outline: BarOutline,
): BarPlace {
  if (!outline.docks) {
    return { docked: false, x: outline.box.x, y: outline.box.y };
  }

  const { box, side } = outline;
  const first = getDockedOutline(side, docks[side].corner, 0);
  const offset = isVertical(side) ? box.y - first.y : box.x - first.x;
  return {
    docked: true,
    side,
    offset: fitDockedOffset(side, offset, docks[side].room),
  };
}

/**
 * Returns how far along its edge a docked bar lies so that it stays within
 * its dock, which has `room` pixels along the edge: at most as far as its
 * dock leaves room for it, at least at its first place.
 *
 * Measured in Windows 95 Paint: a docked bar dragged before its first place
 * docked at its first place. Beyond its dock, Windows 95 Paint docks a bar
 * where it no longer shows: the tool box released with its outline's top at
 * row 496 docked hidden behind the colour box, and the colour box released
 * at the right end of the bottom edge docked with its outline at x 702, cut
 * off by the screen. The application's own rule instead: the whole bar stays
 * within its dock, also after the page becomes smaller (the screen of
 * Windows 95 does not), so that it can be reached.
 */
export function fitDockedOffset(
  side: DockSide,
  offset: number,
  room: number,
): number {
  const size = BAR_SIZE[getBarOfSide(side)];
  const length = isVertical(side) ? size.height : size.width;
  return Math.max(0, Math.min(offset, room - length));
}

/**
 * Where a floating bar's window has its title bar and its close button,
 * counted in pixels from the window's top edge and from its right edge, and
 * how many columns of the title bar before the close button stay on the
 * page so that the title can be held.
 *
 * Measured in Windows 95 Paint: the Tools window at (296, 124), 65 pixels
 * wide, has its title bar on the rows 128 to 142 and its close button at
 * (342, 130) to (354, 140).
 */
const TITLE_BAR = { top: 4, bottom: 18 };
const CLOSE_BUTTON = { left: 19, right: 7 };
const TITLE_TO_HOLD = 8;

/**
 * Returns where a floating bar's window lies so that it can be reached: its
 * title bar's rows, its close button and the columns of the title bar
 * before it on the page. A window that is placed beyond that is moved by
 * the least amount needed.
 *
 * The application's own rule, not measured: on the screen of Windows 95 the
 * pointer cannot leave the screen and the screen does not shrink, while the
 * page can become smaller than the place of the window. The window may
 * still reach past the page's edges, as it can past the screen's edges in
 * Windows 95 (measured: the tool box floated at x -4). Not measured either:
 * two windows put at the same place of a small page cover each other, the
 * colour box's window over the tool box's, until one of them is moved.
 * The page is the room that the window is kept in, see PageRoom: on a page
 * that embeds the application, its whole box, see getWindowRoom().
 */
export function fitFloatingWindow(
  { x, y, width, height }: Box,
  page: PageRoom,
): Box {
  const left = page.x ?? 0;
  const top = page.y ?? 0;
  // The last column of the close button and the last row of the title bar
  // lie on the page, and so do the first column of the close button, less
  // the columns of the title to hold, and the first row of the title bar.
  const right = left + page.width - 1 - (width - CLOSE_BUTTON.right);
  const bottom = top + page.height - 1 - TITLE_BAR.bottom;
  return {
    x: Math.max(
      left + TITLE_TO_HOLD - (width - CLOSE_BUTTON.left),
      Math.min(x, right),
    ),
    y: Math.max(top - TITLE_BAR.top, Math.min(y, bottom)),
    width,
    height,
  };
}

/**
 * Returns whether two boxes have a pixel in common. A docked bar's outline
 * cannot leave its own place to the left or upwards before the pointer
 * stops at the page's edge, except the tool box pressed low and moved up:
 * those sides were not measured.
 */
function overlaps(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

/**
 * Returns where a bar shows so that it can be reached, see fitDockedOffset()
 * and fitFloatingWindow(): `room` is how many pixels the dock of its side
 * has along its edge.
 */
export function keepBarReachable(
  bar: Bar,
  place: BarPlace,
  room: number,
  page: PageRoom,
): BarPlace {
  if (place.docked) {
    return {
      ...place,
      offset: fitDockedOffset(place.side, place.offset, room),
    };
  }

  const size = getFloatingWindow({ x: 0, y: 0, ...BAR_SIZE[bar] });
  const { x, y } = fitFloatingWindow({ ...size, x: place.x, y: place.y }, page);
  return { docked: false, x, y };
}
