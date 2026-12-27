import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { FrameHandle } from './selection-frame';
import { resizeByFrame, SIZING_FRAME_WIDTH } from './sizing-frame';

/**
 * The thumbnail window while it is docked: where it lies from the upper
 * left corner of the main view, how large it is, its frame included, the
 * size kept for it, see getKeptDockedThumbnailSize(), and whether it has
 * been made in its size since the application started, see
 * getDockedThumbnailSize().
 */
export interface ThumbnailDock {
  offset: Point;
  size: Size;
  kept: Size;
  made: boolean;
}

/**
 * Where the upper left corner of the thumbnail window has to lie, from the
 * upper left corner of the main view, for a title drag to dock it.
 *
 * Measured in Windows 95 Paint, with the view's first column and row inside
 * its black line at (63, 44): a window at x 13 to 108 and y 89 or less
 * docks, one at x 12 or 109 or at y 90 does not (two readings at each edge,
 * reached from both sides); the zone went on above the screen's top (y -6
 * docked) and was not bounded below in y as far as a title can be dragged.
 * It moves with the view: with the colour box docked at the top, the view
 * 49 rows lower, y 138 docked and 139 did not; with the tool box hidden,
 * the view 57 columns further left, x 51 docked and 52 did not. Neither
 * the window's size nor the place where its title is pressed changes it.
 */
const DOCK_ZONE = { left: -50, right: 45, bottom: 45 };

/**
 * Returns whether the thumbnail window docks when the first move of a drag
 * of its title puts its upper left corner at the given place, with the main
 * view's first pixel at the given corner, see DOCK_ZONE.
 *
 * Measured in Windows 95 Paint: only the first move of a title drag counts,
 * the one that leaves the box around the press, see leavesTitleDragBox(): a
 * drag whose first move lies outside the zone does not dock, wherever it
 * goes afterwards, and a drag whose first move lies inside it docks, from
 * wherever it began.
 */
export function isInThumbnailDockZone(place: Point, view: Point): boolean {
  const x = place.x - view.x;
  return (
    x >= DOCK_ZONE.left &&
    x <= DOCK_ZONE.right &&
    place.y - view.y <= DOCK_ZONE.bottom
  );
}

/**
 * The height of the floating window's title bar with the silver row below
 * it, which the docked window does not have.
 *
 * Measured in Windows 95 Paint: docked, a window of 120 by 120 pixels is
 * 120 by 104 pixels, one of 80 by 88 pixels 80 by 72; undocked, a docked
 * window of 140 by 124 pixels floats as 140 by 140 pixels.
 */
export const THUMBNAIL_TITLE_HEIGHT = 16;

/**
 * The smallest size of the docked thumbnail window.
 *
 * Measured in Windows 95 Paint: the smallest floating window, 64 by 64
 * pixels, docked as 72 by 72 pixels (one reading); 96 by 64 docked as 96
 * by 72 (one reading).
 */
export const THUMBNAIL_DOCKED_MIN_SIZE: Readonly<Size> = {
  width: 72,
  height: 72,
};

/**
 * Returns the size kept for the docked thumbnail window when the floating
 * window of the given size docks: without its title bar, as large as it
 * may be, see getDockedThumbnailSize().
 *
 * Measured in Windows 95 Paint: the size Paint writes for the docked
 * window is the floating window's size at the last docking less the title
 * bar: 500 by 400 pixels docked, shown as 357 by 217, wrote 500 by 384.
 * Sizing the docked window by its frame does not change it: docked at 120
 * by 104 pixels and sized to 357 by 217, Paint wrote 120 by 104. So the
 * original forgets the frame's sizing of a docked window at the next
 * start; the application does the same.
 */
export function getKeptDockedThumbnailSize({ width, height }: Size): Size {
  return { width, height: height - THUMBNAIL_TITLE_HEIGHT };
}

/**
 * Returns the size the docked thumbnail window is made in from the size
 * kept for it, see getKeptDockedThumbnailSize(), with the main view of the
 * given size: in whole pixels, at least THUMBNAIL_DOCKED_MIN_SIZE and at
 * most about half the view, see getDockedThumbnailCap().
 *
 * Measured in Windows 95 Paint: the window is made so when it docks and
 * when it shows docked after a start, at the view's upper left corner.
 * Within a session it keeps the size its frame gave it: sized to 200 by
 * 160 pixels, it came back so after Show Thumbnail off and on, and after
 * a zoom of 100 % and back with Show Thumbnail. Not measured: File > New
 * and File > Open before the window shows again, after which it keeps
 * that size here as well. 120 by 120 pixels dock as 120 by 104, 220 by 180
 * as 220 by 164, 80 by 88 as 80 by 72 and 64 by 64 as 72 by 72; 500 by
 * 400 pixels docked as 357 by 217 with a view of 716 by 434 pixels, as
 * 386 by 217 with a view of 773 by 434 pixels (tool box hidden) and as 357
 * by 241 with a view of 716 by 482 pixels (colour box hidden). Kept as 500
 * by 384, it came back as 95 by 131 in a view of 190 by 263 pixels; kept
 * as 600 by 400 as 357 by 217, as 40 by 40 as 72 by 72.
 *
 * Measured as well: made, the window keeps its size when the view changes
 * its size afterwards: 120 by 241 stayed so when the colour box was shown
 * again, 120 by 228 when the status bar was, and 95 by 131 when the small
 * view was made large again.
 */
export function getDockedThumbnailSize(kept: Size, view: Size): Size {
  return fitDockedThumbnail(kept, getDockedThumbnailCap(view));
}

/**
 * Returns the given size in whole pixels, at least
 * THUMBNAIL_DOCKED_MIN_SIZE and at most the given largest size. Not
 * measured: a largest size below THUMBNAIL_DOCKED_MIN_SIZE (a view
 * narrower than 145 or lower than 144 pixels), where the smallest size
 * wins here.
 */
function fitDockedThumbnail(size: Size, most: Size): Size {
  const fit = (length: number, largest: number, least: number): number =>
    Math.max(least, Math.min(Math.round(length), largest));
  return {
    width: fit(size.width, most.width, THUMBNAIL_DOCKED_MIN_SIZE.width),
    height: fit(size.height, most.height, THUMBNAIL_DOCKED_MIN_SIZE.height),
  };
}

/**
 * Returns the largest size of the docked thumbnail window with the main
 * view of the given size: when it is made, see getDockedThumbnailSize(),
 * and when its frame sizes it, see resizeDockedThumbnail().
 *
 * Measured in Windows 95 Paint: the height is half the view's height,
 * rounded down, in all six readings (217 for 435 rows counted to the
 * view's last row, 241, 228, 131 for 263, 155 for 311, 142 for 285). The
 * width was 357 for a view of 716 pixels, 386 for 773, 95 for 190 and
 * 123 for 247 or 248 (where the view's last column was unsure); no one
 * formula of the view's width gives all four. The one here fits all but
 * the view of 190 pixels, where it gives 94: a known difference of one
 * pixel, which may lie in what counts as the view's width.
 */
function getDockedThumbnailCap(view: Size): Size {
  return {
    width: Math.floor((view.width - 1) / 2),
    height: Math.floor(view.height / 2),
  };
}

/**
 * How far the parts of the docked window's frame that do nothing reach
 * along its right and its bottom side from the window's upper left
 * corner, and the corner zone from the lower right corner, in pixels.
 *
 * Measured in Windows 95 Paint, docked at (75, 56), 120 by 104 pixels: on
 * the right side the rows 56 to 77 do nothing, 78 to 137 size the right
 * side, 138 to 159 both sides; on the bottom the columns 75 to 96 do
 * nothing, 97 to 172 size the bottom, 173 to 194 both sides (read from the
 * pointer's shape and from drags of 10 pixels). Why 22 is not explained.
 */
const DOCKED_FRAME_END = 22;

/**
 * How far the frame and the sunken edge around the docked window's view
 * reach in from each side of the window, in pixels.
 *
 * Measured in Windows 95 Paint, docked at (75, 56): presses on the left
 * side at (76, 100) and on the sunken edge at (79, 100), on the top side
 * at (135, 57) and on the sunken edge at (135, 60), dragged 40 pixels,
 * did nothing; with the Brush or the Select tool chosen, presses on the
 * dead parts of the right and the bottom side, at (193, 66) and (85, 158),
 * and on the sunken edge along them, at (190, 120) and (150, 155), dragged
 * 40 pixels out, did nothing either: no sizing, no outline, no undock and
 * no change on the screen.
 */
const DOCKED_VIEW_START = SIZING_FRAME_WIDTH + 2;

/**
 * What a press on the docked thumbnail window at a pixel of it does: take
 * hold of its frame at the given handle (`size`), nothing at all
 * (`nothing`), or, inside the frame, start a drag that takes the window
 * off (`undock`), see hitDockedThumbnailFrame().
 */
export interface DockedThumbnailPress {
  does: 'size' | 'nothing' | 'undock';
  handle?: FrameHandle;
}

const NOTHING: DockedThumbnailPress = { does: 'nothing' };

/**
 * Returns what a press on the docked thumbnail window of the given size
 * does at the given pixel, counted from its upper left corner, see
 * DockedThumbnailPress.
 *
 * Measured in Windows 95 Paint: only the right and the bottom side of the
 * frame size the docked window, without the first 22 pixels from its
 * upper left corner and with the last 22 before the lower right corner as
 * the corner, see DOCKED_FRAME_END. The pointer is the arrow over the
 * left and the top side, over the dead parts of the right and the bottom
 * side and over the sunken edge, see DOCKED_VIEW_START, and a press there,
 * dragged by 40 pixels, showed no outline, neither sized the window, nor
 * took it off, nor drew. Only a press inside the view takes it off.
 */
export function hitDockedThumbnailFrame(
  point: Point,
  size: Size,
): DockedThumbnailPress {
  const x = Math.floor(point.x);
  const y = Math.floor(point.y);
  const right = x >= size.width - SIZING_FRAME_WIDTH;
  const bottom = y >= size.height - SIZING_FRAME_WIDTH;
  if (right || bottom) {
    return getLiveSide(right ? y : x, right ? size.height : size.width, right);
  }
  const inside = (at: number, length: number): boolean =>
    at >= DOCKED_VIEW_START && at < length - DOCKED_VIEW_START;
  return inside(x, size.width) && inside(y, size.height)
    ? { does: 'undock' }
    : NOTHING;
}

/**
 * Returns what a press does at the given pixel along the docked window's
 * right side (or its bottom side) of the given length.
 */
function getLiveSide(
  along: number,
  length: number,
  right: boolean,
): DockedThumbnailPress {
  if (along < DOCKED_FRAME_END) {
    return NOTHING;
  }
  if (along >= length - DOCKED_FRAME_END) {
    return {
      does: 'size',
      handle: { horizontal: 'right', vertical: 'bottom' },
    };
  }
  const handle: FrameHandle = right
    ? { horizontal: 'right', vertical: 'middle' }
    : { horizontal: 'middle', vertical: 'bottom' };
  return { does: 'size', handle };
}

/**
 * Returns the docked thumbnail window after its frame was dragged by the
 * given number of pixels at the given handle, with the main view of the
 * given size. Its place never moves.
 *
 * Measured in Windows 95 Paint: the right side by -200 pixels gave 72
 * pixels of width, the bottom by -150 72 pixels of height; the right side
 * to the screen's edge 357 pixels of width and the bottom to row 590 217
 * pixels of height with a view of 716 by 434 pixels, the largest size at
 * docking, see getDockedThumbnailCap(); in a view of 190 by 263 pixels, a
 * window of 95 by 131 stayed so with its right and its bottom side dragged
 * by 2 and by 40 pixels; with the colour box hidden (a view of 716 by 482
 * pixels) the bottom dragged to the cap gave 241 pixels of height. A
 * window of 357 by 217 pixels left larger than a view of 190 by 263 that
 * had got smaller was cut to the cap of that view, 95 by 131, both ways,
 * by the first drag of its bottom side by -10 pixels; then the bottom by
 * +10, -10 and +10 gave 131, 121 and 131 pixels of height. Not measured:
 * frame drags at other zoom levels than 400 %, and a first drag of the
 * right side or of the corner of a window larger than the view, which cut
 * it the same way here.
 */
export function resizeDockedThumbnail(
  box: Box,
  handle: FrameHandle,
  by: Point,
  view: Size,
): Box {
  // Only the right and the bottom side move.
  const live: FrameHandle = {
    horizontal: handle.horizontal === 'right' ? 'right' : 'middle',
    vertical: handle.vertical === 'bottom' ? 'bottom' : 'middle',
  };
  const sized = resizeByFrame(box, live, by, THUMBNAIL_DOCKED_MIN_SIZE);
  return { ...sized, ...getDockedThumbnailSize(sized, view) };
}

/**
 * Returns the size of the window that a docked thumbnail window of the
 * given size floats as when it is dragged off: with its title bar again,
 * see THUMBNAIL_TITLE_HEIGHT. The size it had before it docked is lost.
 *
 * Measured in Windows 95 Paint: 72 by 72 floats as 72 by 88, 357 by 217 as
 * 357 by 233, 220 by 164 as 220 by 180.
 */
export function getUndockedThumbnailSize({ width, height }: Size): Size {
  return { width, height: height + THUMBNAIL_TITLE_HEIGHT };
}

/**
 * The outline of a drag that takes the docked thumbnail window off: where
 * it shows, and whether the window floats there at the release.
 */
export interface ThumbnailUndockOutline {
  box: Box;
  floats: boolean;
}

/**
 * Returns the outline of a drag of the docked thumbnail window at the given
 * box that the pointer has moved by the given distance, with the main view's
 * first pixel at the given corner.
 *
 * Measured in Windows 95 Paint: the dotted outline shows from the first
 * pixel of the move, the window's box moved with the pointer, in the docked
 * size while that place lies in the zone of a title drag, see
 * isInThumbnailDockZone(), and in the floating size outside it, see
 * getUndockedThumbnailSize(). Released outside, the window floats there;
 * inside, it stays docked where it was. From (75, 56), 140 by 124 pixels,
 * with the view at (63, 44): 33 pixels to the right, 33 down and 62 to the
 * left stayed docked, 34 to the right, 34 down and 63 to the left floated.
 *
 * Measured in Windows 95 Paint: only a move takes the window off; docked
 * at (75, 92), outside the zone (a title drag whose first move led into
 * the zone docked it where it lay), a click and a double click left it
 * docked, a drag of 1 pixel to the right floated it at (76, 92) and one of
 * 5 pixels at (80, 92), 120 by 120 pixels. A window docked in the zone
 * and dragged out of it and back before the release stayed docked. Not
 * measured: such a drag of a window docked outside the zone, which stays
 * docked here when it comes back to the place of the press.
 */
export function getThumbnailUndockOutline(
  docked: Box,
  moved: Point,
  view: Point,
): ThumbnailUndockOutline {
  const place = { x: docked.x + moved.x, y: docked.y + moved.y };
  const floats =
    (moved.x !== 0 || moved.y !== 0) && !isInThumbnailDockZone(place, view);
  const size = floats ? getUndockedThumbnailSize(docked) : docked;
  return {
    box: { ...place, width: size.width, height: size.height },
    floats,
  };
}

/**
 * How much of each side of the docked thumbnail window is cut off, in
 * pixels, see getDockedThumbnailClip().
 */
export interface ThumbnailClip {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Returns how much of the docked thumbnail window at the given box is cut
 * off by the main view's box: it shows only where it lies in the view.
 *
 * Measured in Windows 95 Paint: docked at (20, -1), the window showed from
 * the view's first column and row, (63, 44), on; its parts left of the view
 * and above it did not show.
 */
export function getDockedThumbnailClip(window: Box, view: Box): ThumbnailClip {
  const cut = (outside: number): number => Math.max(0, outside);
  return {
    top: cut(view.y - window.y),
    right: cut(window.x + window.width - (view.x + view.width)),
    bottom: cut(window.y + window.height - (view.y + view.height)),
    left: cut(view.x - window.x),
  };
}

/**
 * The size of the main view in the frames of a screen, for how many frames
 * it has stayed so, and whether that is enough to count as settled, see
 * settleView().
 */
export interface ViewSettling {
  size: Size;
  frames: number;
  settled: boolean;
}

/**
 * For how many frames the view's size has to stay the same to count as
 * settled. The application's own: the view gets its scroll bars only once
 * the picture shows in its new size, a frame or so later.
 */
const SETTLED_FRAMES = 2;

export const NOT_SETTLED: ViewSettling = {
  size: { width: 0, height: 0 },
  frames: 0,
  settled: false,
};

/**
 * Returns how the view has settled after a frame in which it had the given
 * size: an empty view or a new size counts the frames from 0 again.
 */
export function settleView(previous: ViewSettling, size: Size): ViewSettling {
  const same =
    size.width > 0 &&
    size.height > 0 &&
    size.width === previous.size.width &&
    size.height === previous.size.height;
  const frames = same ? previous.frames + 1 : 0;
  return { size, frames, settled: frames >= SETTLED_FRAMES };
}
