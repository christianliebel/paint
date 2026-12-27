import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { ContentsButton } from './help-contents';
import type { FrameHandle } from './selection-frame';
import { hitSizingFrame, limitFrameDrag, resizeByFrame } from './sizing-frame';
import { getLocalStorage } from './stored-canvas-size';

/**
 * The tabs of Help Topics, in their order.
 */
export const HELP_TABS = ['contents', 'index', 'find'] as const;
export type HelpTab = (typeof HELP_TABS)[number];

/**
 * Returns the tab that Ctrl+Tab (or Ctrl+Shift+Tab, `back`) goes to, or
 * nothing at the end.
 *
 * Measured in Windows 95 Paint: Ctrl+Tab goes to the next tab and
 * Ctrl+Shift+Tab to the one before; neither wraps: Ctrl+Tab on Find and
 * Ctrl+Shift+Tab on Contents do nothing.
 */
export function getNextTab(tab: HelpTab, back: boolean): HelpTab | undefined {
  return HELP_TABS[HELP_TABS.indexOf(tab) + (back ? -1 : 1)];
}

/**
 * How far a place of Windows 95's screen lies below the same place of the
 * application: Paint's window, maximized, begins 4 pixels above the
 * screen, and the application's box lies 22 rows below that corner (its
 * frame and its title bar), see getPaintWindowBox().
 */
const SCREEN_TOP = 18;

/**
 * Returns where a place of Windows 95's screen, with Paint's window
 * maximized on it, lies in the application, whose box stands for that
 * window below its title bar: what the help windows are placed by. The
 * help of Windows 95 is a program of its own whose windows have places on
 * the screen; here they are windows of the application.
 */
export function fromScreen({ x, y }: Point): Point {
  return { x, y: y - SCREEN_TOP };
}

/**
 * Where Help Topics opens, on Windows 95's screen.
 *
 * Measured in Windows 95 Paint: its frame at (200, 50) at the first
 * opening of a help session (F1, Help > Help Topics, four sessions),
 * wherever Paint's window lies; once dragged elsewhere, it opens at that
 * place in the next session (4 of 4), also after Paint was started again
 * (2 of 2), see getStoredHelpTopicsPlace().
 */
export const HELP_TOPICS_PLACE: Readonly<Point> = { x: 200, y: 50 };

/**
 * Where the message that a word is not in the Index lies, on Windows 95's
 * screen.
 *
 * Measured in Windows 95 Paint: its frame of 500 by 119 pixels at (153,
 * 249), wherever Paint's window and Help Topics lay: neither centred on
 * the screen nor on a window.
 */
export const NOT_FOUND_PLACE: Readonly<Point> = { x: 153, y: 249 };

/**
 * Returns the size of Help Topics' frame.
 *
 * Measured in Windows 95 Paint: 434 by 428 pixels; once the Find tab has
 * been shown, 443 by 443 on every tab until Help Topics closes, see
 * openHelpTopics(). Its pages and its push buttons grow and move with it;
 * what lies on the pages stays where it is.
 */
export function getHelpTopicsSize(findShown: boolean): Size {
  return findShown ? { width: 443, height: 443 } : { width: 434, height: 428 };
}

/**
 * What a push button of Help Topics shows: its caption, its underlined
 * letter and whether it can be pressed.
 */
export interface HelpButton {
  caption: string;
  mnemonic?: string;
  disabled: boolean;
}

/**
 * Returns the first two push buttons at the bottom of Help Topics for a
 * tab, beside Cancel.
 *
 * Measured in Windows 95 Paint: on Contents "Open" (O underlined) for a
 * closed book, "Close" (l) for an open one, "Display" (D) for a topic, and
 * "Print..." (P), for a book and for a topic; on Index and Find "Display"
 * and a grey "Print...". On Find, Display can be pressed while the list of
 * topics is empty, and then does nothing.
 * Not measured: Contents with nothing selected, as in a help without
 * content, where both are grey here.
 */
export function getHelpButtons(
  tab: HelpTab,
  contentsButton: ContentsButton,
  selected: boolean,
): [HelpButton, HelpButton] {
  const mnemonics: Record<ContentsButton, string> = {
    Open: 'O',
    Close: 'l',
    Display: 'D',
  };
  const caption = tab === 'contents' ? contentsButton : 'Display';
  return [
    {
      caption,
      mnemonic: mnemonics[caption],
      disabled: tab === 'contents' && !selected,
    },
    {
      caption: 'Print...',
      mnemonic: 'P',
      disabled: tab !== 'contents' || !selected,
    },
  ];
}

/**
 * The key under which the application remembers the tab that Help Topics
 * showed last.
 */
export const HELP_TAB_KEY = 'paint.helpTopicsTab';

/**
 * Returns the tab that Help Topics opens on: the one it showed last.
 *
 * Measured in Windows 95 Paint: Help Topics remembers its last tab across
 * sessions, also after Paint was closed (the help keeps it in a file of its
 * own); the first opening shows Contents.
 */
export function getStoredHelpTab(
  storage: Storage | null = getLocalStorage(),
): HelpTab {
  try {
    const stored = storage?.getItem(HELP_TAB_KEY);
    return HELP_TABS.find((tab) => tab === stored) ?? 'contents';
  } catch {
    return 'contents';
  }
}

/**
 * Remembers the tab that Help Topics shows, see getStoredHelpTab().
 */
export function storeHelpTab(
  tab: HelpTab,
  storage: Storage | null = getLocalStorage(),
): void {
  try {
    storage?.setItem(HELP_TAB_KEY, tab);
  } catch {
    // The storage is full or not allowed: the tab is not remembered.
  }
}

/**
 * Where Topics Found lies on Help Topics, from the corner of Help Topics'
 * frame to the corner of its own, and its least size.
 *
 * Measured in Windows 95: its frame at (227, 176) with Help Topics at
 * (200, 50), also with Help Topics at (300, 50); 238 rows high for 2 to
 * about 82 topics, and 294 pixels wide at the least, see
 * getTopicsFoundWidth().
 */
export const TOPICS_FOUND_OFFSET: Readonly<Point> = { x: 27, y: 126 };
export const TOPICS_FOUND_SIZE: Readonly<Size> = { width: 294, height: 238 };

/**
 * How much wider Topics Found's frame is than the longest of its topics'
 * titles, in pixels.
 */
const TOPICS_FOUND_TITLE_ROOM = 54;

/**
 * Returns the width of Topics Found's frame for the advance width of the
 * longest of its topics' titles, in the font of its list: 54 pixels more,
 * but at least 294. The title's text begins 18 pixels from the frame's
 * left edge, and the room of the list's vertical scroll bar is kept
 * whether the bar shows or not.
 *
 * Measured in Windows 95, in the help of Windows itself (46 keywords;
 * every reopening gave the same frame): 294 where the longest title's ink
 * was 179 to 233 pixels wide, 296 for 240, and 299, 302, 309, 311, 318 up
 * to 415 and 460 (ink 404) for longer ones, in no steps; the same width
 * with and without the scroll bar for equally long titles (2 and 32
 * topics). Of 20 widths foretold by the rule from the titles' ink, 17 were
 * read as foretold and 3 one pixel wider, as their last character left
 * two columns empty. The titles of Paint's own help are short:
 * there it was always 294. No title was cut and no horizontal scroll bar
 * showed. Not measured: the advance widths themselves (the rule was found
 * from the last column of ink, 37 or 38 pixels before the frame's right
 * edge, as the last character leaves one or two columns empty), and a
 * largest width, the widest read being 460. A width that is not whole, as
 * in a font of the browser, is rounded up here, so that no title is cut.
 */
export function getTopicsFoundWidth(longestTitle: number): number {
  return Math.max(
    TOPICS_FOUND_SIZE.width,
    Math.ceil(longestTitle) + TOPICS_FOUND_TITLE_ROOM,
  );
}

/**
 * The parts of Topics Found that follow its width, in pixels from its
 * frame's left edge: the width of the list box, and the left edges of
 * Display and Cancel.
 */
export interface TopicsFoundLayout {
  list: number;
  display: number;
  cancel: number;
}

/**
 * Returns the parts of Topics Found that follow its width, see
 * getTopicsFoundWidth(): the list box grows and the push buttons move by
 * as much as the frame is wider than 295 pixels.
 *
 * Measured in Windows 95: at the least width, 294, the list box is 267
 * pixels wide from x 14, Display's outer black edge at x 125 and Cancel's
 * left edge at 206 (Paint's help and Windows' own); at 296 the list box is
 * 268 wide, Display at 126 and Cancel at 207. Read from the pictures of
 * 23 greater widths, 299 to 460: Display's left edge 170 pixels and
 * Cancel's right edge 15 pixels before the frame's right edge (Cancel
 * taken as wide as Display, 75 pixels); the list box 28 pixels narrower
 * than the frame (the right edge checked at 302, 357, 367 and 460). So
 * at every greater width everything lies one pixel less to the right than
 * at 294. Not measured: a width of 295, which none of about 90 keywords
 * gave.
 */
export function getTopicsFoundLayout(width: number): TopicsFoundLayout {
  const grown = Math.max(0, width - 295);
  return { list: 267 + grown, display: 125 + grown, cancel: 206 + grown };
}

/**
 * Returns where Topics Found's frame begins on the room: at the given
 * place, moved left as far as needed for its right edge to stay inside
 * the room, but never past the room's left edge, which wins for a window
 * wider than the room, and moved up as far as needed for its lower edge
 * to stay inside it, but never above the room's top, which wins for a
 * room lower than the window, so that its title bar can be reached.
 *
 * The room's lower edge stands for row 568 of Windows 95's screen, four
 * rows above the task bar, the row that the help keeps its windows above,
 * as for Help Topics, see getHelpTopicsPlace(): the window's last row is
 * the room's last one. The dialogs map the room otherwise, see
 * OFFSET_DIALOG_GAP: there its lower edge stands for the task bar's
 * first row, and a dialog that keeps four rows from the task bar ends
 * four rows above the room's last row.
 *
 * Measured in Windows 95, on a screen of 800 by 600 pixels: with Help
 * Topics at (400, 50), Topics Found 460 pixels wide opened at x 340, its
 * right edge on the screen's last column (2 readings); with Help Topics
 * at (-50, 50) at x 0; with Help Topics at (200, 250) and (200, 205) at y
 * 330, its lowest row 567, and at (200, 195) at y 321, as without the
 * edge (2 of 2 each); with Help Topics at (-300, -18) at (0, 108). The
 * upper edge cannot be reached there: Help Topics' top stays at -18 at the
 * highest, whether moved by the mouse or the keyboard, so that Topics
 * Found opens at 108 at the highest. Keeping it below the room's top is
 * the application's own, as for its other windows, see
 * keepHelpWindowInRoom(). Not measured: a window wider than the screen.
 */
export function getTopicsFoundPlace(
  place: Point,
  width: number,
  room: Box,
): Point {
  const right = room.x + room.width - width;
  const bottom = room.y + room.height - TOPICS_FOUND_SIZE.height;
  return {
    x: Math.max(room.x, Math.min(place.x, right)),
    y: Math.max(room.y, Math.min(place.y, bottom)),
  };
}

/**
 * The topic window: its place on Windows 95's screen, its width, its
 * highest height, and what it has around the text, in pixels.
 *
 * Measured in Windows 95 Paint: x 510 to 790 (281 wide) and top 59 for
 * every topic in every session (over 60 openings); the height follows the
 * topic, from 145 to 508 pixels (the bottom then at 566, above the task
 * bar). The text begins 46 rows below the frame's top (frame, title bar,
 * button bar) and ends 6 rows above its bottom.
 */
export const TOPIC_WINDOW = {
  place: { x: 510, y: 59 },
  width: 281,
  maxHeight: 508,
  textTop: 46,
  textBottom: 6,
} as const;

/**
 * Returns the height of the topic window for a text of the given height:
 * fitted to it, up to the highest height, which a taller text scrolls in;
 * no higher than the room below the window's top.
 *
 * Measured in Windows 95 Paint: 15 topics displayed one after another
 * into the window at its own place were each fitted (15 of 15), also
 * after the window had been made taller (3 of 3). Not measured: a screen
 * too low for the window, where it ends at the room's bottom here. For a
 * taller topic displayed while the window shows a scroll bar, see
 * HelpElement.getTopicRoom().
 */
export function getTopicWindowHeight(
  textHeight: number,
  roomHeight: number = Number.POSITIVE_INFINITY,
  barRows = 1,
): number {
  const around = getTopicTextTop(barRows) + TOPIC_WINDOW.textBottom;
  return Math.max(
    around,
    Math.min(around + textHeight, TOPIC_WINDOW.maxHeight, roomHeight),
  );
}

/**
 * How wide a push button of the topic window's bar is, how far the bar
 * keeps its buttons from the frame's sides, and how high a row of it is,
 * in pixels.
 */
const BAR_BUTTON = 65;
const BAR_SIDE = 6;
export const TOPIC_BAR_ROW = 21;

/**
 * Returns in how many rows the topic window's bar shows its three push
 * buttons in a window of the given width.
 *
 * Measured in Windows 95 Paint, with the window narrowed by its frame: the
 * buttons are 65 pixels wide, the first at 6 pixels from the frame's left
 * edge, the next ones joined to it; a button stays in its row while its
 * last column lies at least 6 columns left of the frame's last one, else
 * it starts a new row at the left. One row from 207 pixels on (2 of 2),
 * two rows from 142 to 206 (2 of 2 at 142; one reading each at 206 and
 * 205), three below (2 of 2 at 141; one each at 140, 120, 119, 116 and
 * 113); the first button never moves down.
 */
export function getTopicBarRows(width: number): number {
  const perRow = Math.max(1, Math.floor((width - 2 * BAR_SIDE) / BAR_BUTTON));
  return Math.ceil(3 / perRow);
}

/**
 * Returns how far below the topic window's top its text begins, for a bar
 * of the given number of rows.
 *
 * Measured in Windows 95 Paint: each row of the bar is 21 pixels high; the
 * text begins 46, 67 and 88 rows below the frame's top for one, two and
 * three rows.
 */
export function getTopicTextTop(barRows: number): number {
  return TOPIC_WINDOW.textTop + TOPIC_BAR_ROW * (barRows - 1);
}

/**
 * The least size of the topic window, and how far the corners of its
 * sizing frame reach along its sides, in pixels.
 *
 * Measured in Windows 95 Paint: dragged smaller, the window stops at 112
 * by 27 pixels, its frame and title bar only, no bar and no text (2 of 2).
 * The sizing frame is the window's outer 4 pixels exactly, at every side
 * and corner (3 pixels in sizes, 4 shows the arrow, also diagonally at
 * the corners); each of the four corners reaches 22 pixels from the
 * window's outer corner along both of its sides (2 of 2 at each bound).
 */
const TOPIC_WINDOW_LEAST: Readonly<Size> = { width: 112, height: 27 };
const TOPIC_WINDOW_CORNER = 22;

/**
 * Returns where the sizing frame of the topic window is taken hold of at
 * the given pixel of the window, see TOPIC_WINDOW_LEAST.
 */
export function hitTopicWindowFrame(
  point: Point,
  size: Size,
): FrameHandle | undefined {
  return hitSizingFrame(point, size, TOPIC_WINDOW_CORNER);
}

/**
 * Returns the topic window's box after its sizing frame was dragged by the
 * given number of pixels at the given handle, see resizeByFrame().
 *
 * Measured in Windows 95 Paint: a side moves alone (the left one 60 pixels
 * to the left: (450, 59), 341 wide from (510, 59), 281 wide; the bottom one
 * 60 up and down), and the window is drawn at its new size while the frame
 * is held, its text wrapped anew; it stops at its least size, see
 * TOPIC_WINDOW_LEAST.
 */
export function resizeTopicWindow(
  box: Box,
  handle: FrameHandle,
  by: Point,
): Box {
  return resizeByFrame(box, handle, by, TOPIC_WINDOW_LEAST);
}

/**
 * How wide the scroll bar of the topic window's text is, in pixels.
 */
export const TOPIC_SCROLL_BAR = 16;

/**
 * How far the lines of the topic window's text keep from the right edge
 * of the text, in pixels.
 */
export const TOPIC_TEXT_RIGHT = 10;

/**
 * How much wider than the room beside the scroll bar the text of the
 * topic window wraps, in pixels, while a scroll bar shows in a window
 * restored from being maximized: as much as the lines keep from the right
 * edge, so that they end before the scroll bar.
 *
 * Measured in Windows 95 Paint, the original's quirk: maximized and
 * restored, a window whose topic had a scroll bar had its frame and its
 * scroll bar as before, but its text wrapped 16 pixels wider, as with no
 * scroll bar (28 lines became 26; 4 of 4); a topic with no scroll bar
 * wrapped as before. Sized by its right side first, the window did the
 * same (2 of 2). The ink always ended before the scroll bar (the last ink
 * at 757 with the scroll bar from 769, at 716 with it from 729). The topic
 * displayed anew, the window sized by 1 pixel and back, or closed and
 * opened again, it wrapped as before (1 reading each). Known difference:
 * here the text wraps only 10 pixels wider, as far as its lines keep from
 * the scroll bar, so that no line ends under it. A topic displayed by Back
 * wrapped as before, also the same topic after its own restoring (2 of
 * 2). A text that fits at the full width once restored loses its scroll
 * bar and wraps at the full width, as at a fresh display (2 of 2, with a
 * scroll bar kept from a lower size, see HelpTopicWindow.keepScrollBar()).
 * The topics of Paint's help have no jumps inside their text. Not
 * measured: a text that needs its scroll bar after the restoring, when
 * the scroll bar had stayed from a lower size.
 */
export const TOPIC_WRAP_EXTRA = Math.min(TOPIC_SCROLL_BAR, TOPIC_TEXT_RIGHT);

/**
 * What an arrow key does to the frame of the topic window while it is
 * held: which sides are held afterwards, how far the sides held move at
 * once, and on which axes that step is kept for the moves of the pointer
 * that follow, see getFrameKeyStep().
 */
export interface FrameKeyStep {
  handle: FrameHandle;
  by: Point;
  kept: { x: boolean; y: boolean };
}

/**
 * Returns what an arrow key does to the frame of the topic window while
 * it is held, see FrameKeyStep: an arrow along a side held moves it by the
 * step; an arrow across a side held moves nothing, but the side it points
 * to is held as well from then on, as at a corner.
 *
 * Measured in Windows 95 Paint, each arrow moved the side held 9 pixels at
 * once: Left and Right at the left or the right side, and both arrows at
 * each corner, for good, the moves of the pointer that followed keeping
 * the step; Up and Down at the top or the bottom side until the pointer
 * moved again, which put the side back under it. Right or Left with the
 * bottom side held, or Up or Down with the right side held, moved
 * nothing, and the side it points to followed the pointer from then on,
 * the window sized at that corner (2 of 2 each); so did Left and Right
 * with the top side held, and Up and Down with the left side held (2 of
 * 2 each). After Right with the bottom side held, a second Right or Left
 * moved the side joined 9 pixels its way at once (2 of 2 each), and so
 * did a second Left with the bottom side held, and a second Up or Down
 * with the right side held, the moves that followed keeping the step (2
 * of 2 each). For the least size, see stepTopicFrame(). With the bottom
 * side dragged to the greatest size, Down and a further move changed
 * nothing (2 of 2), as here; the original draws the window there over the
 * task bar, where the room stops it earlier here, see limitFrameDrag().
 */
export function getFrameKeyStep(
  handle: FrameHandle,
  step: Point,
): FrameKeyStep {
  const { horizontal, vertical } = handle;
  const corner = horizontal !== 'middle' && vertical !== 'middle';
  const across = {
    x: step.x !== 0 && horizontal === 'middle',
    y: step.y !== 0 && vertical === 'middle',
  };
  return {
    handle: {
      horizontal: across.x ? getSideTo(step.x, 'left', 'right') : horizontal,
      vertical: across.y ? getSideTo(step.y, 'top', 'bottom') : vertical,
    },
    by: { x: across.x ? 0 : step.x, y: across.y ? 0 : step.y },
    kept: { x: horizontal !== 'middle', y: corner },
  };
}

function getSideTo<T>(step: number, before: T, after: T): T {
  return step < 0 ? before : after;
}

/**
 * Returns how far the sides held have moved from one box of the window to
 * another, by axis.
 */
export function getFrameDelta(from: Box, to: Box, handle: FrameHandle): Point {
  const side = (
    held: string,
    start: number,
    length: number,
    toStart: number,
    toLength: number,
  ): number => {
    if (held === 'left' || held === 'top') {
      return toStart - start;
    }
    if (held === 'right' || held === 'bottom') {
      return toStart + toLength - start - length;
    }
    return 0;
  };
  return {
    x: side(handle.horizontal, from.x, from.width, to.x, to.width),
    y: side(handle.vertical, from.y, from.height, to.y, to.height),
  };
}

/**
 * The frame of the topic window while a pointer holds it: the sides held,
 * where the pointer took hold, the window's box then, and how far the
 * sides held have moved since.
 */
export interface FrameHold {
  handle: FrameHandle;
  start: Point;
  box: Box;
  by: Point;
  /**
   * How far the pointer lies from the start, while arrows have moved the
   * sides since its last move: where it put them, or where a kept step put
   * them, as the next move goes on from there, see stepTopicFrame().
   */
  pointerBy?: Point;
}

/**
 * Returns the frame held and the window's new box after an arrow key, see
 * getFrameKeyStep(). A side that joins starts from where the pointer is,
 * so nothing jumps; on an axis with no side held, the pointer's way so far
 * is kept for that. A step starts from where the side lies: at the least
 * size, or at the room's edge, nothing moves, so the arrow back moves the
 * side at once. Where a step is kept, the next move goes on from the side
 * as if the pointer lay on it, see getFrameKeyStep().
 *
 * Measured in Windows 95 Paint, at the least size: the arrow toward
 * smaller did nothing and the arrow toward larger moved the side 9 pixels
 * at once, at the bottom, the top and the right side (2 of 2 each), the
 * next move putting the top or the bottom side back under the pointer. At
 * the bottom right corner dragged to the least size, Right moved the
 * right side 9 pixels at once, and the next move sized the window at the
 * corner from there, both sides following the pointer at once (2 of 2).
 * Known difference: at the right side held at the least width, Left
 * moved nothing but put the pointer 10 pixels inside the side, where the
 * side would have gone, less one; Right then moved the side 9 pixels out
 * and left the pointer there, so that a move of one pixel took the side
 * back to the least width (2 of 2 each). The mirror at the left side held
 * at the least width: Right moved nothing but put the pointer 10 pixels
 * inside the side, Left then moved the side 9 pixels out at once and
 * left the pointer there, and a move of one pixel took the side back to
 * the least width (2 of 2). The browser cannot move the pointer, and the
 * step is kept here at both sides, as at a wider window. Not measured:
 * the room's edge, which stands for the screen's here.
 *
 * Measured in Windows 95 Paint, with the bottom side held: an arrow moved it 9
 * pixels only where its new place lay at least one row above the row where it
 * was pressed, or where Down took it no lower than the pointer had put it last,
 * else nothing: with the bottom at the press on row 339, Up moved it from 339
 * (no move), 340, 343 and 347, but not from 348 and 359; Down did nothing from
 * 339, 340, 338, 331 and 330, and moved it from 329, 328 and 309; Down after
 * Ups took it back to 339, 340, 343 and 347 (Up, Down) and to 339 (Up, Up,
 * Down, Down), but no further (Up, Down, Down); from 359 Up and Down did
 * nothing (2 of 2 each, 3 of 3 with no move). Why Down may go back that far was
 * not found. With the top side held, pressed on row 60, the mirror: an arrow
 * moved it 9 pixels only where its new place lay at or below that row, the row
 * itself too, or where Up took it no higher than the pointer had put it last:
 * Down from 58, 59, 51 and 68, Up neither from 59, 68 nor 50, and Down not from
 * 50; Up after Downs took it back to 68 and 59 (Down, Down, Up, Up) and from 77
 * to 68 (2 of 2 each). The next move put the side back under the pointer. At
 * the least height Down moved the bottom 9 pixels (2 of 2). The left and the
 * right side have no such limit: Right moved the right side 9 pixels from 700,
 * 701, 699, 691 and 690 with the press at 700, and so did Left with no move;
 * Left and Right moved the left side 9 pixels with no move and from 9 pixels
 * out or in, the step kept (2 of 2 each, 3 of 3 for Left at the right side, 1
 * reading from 699); Down at the bottom right corner with no move moved as well
 * (3 of 3); an arrow that joined a corner was followed by Down moving the
 * bottom back to 339 and a move of one pixel then to 340 (2 of 2 each), as a
 * corner has no limit. For a second key at the left or the right side, see the
 * window's stepFrame(). Not measured: the right side dragged 8 or 30 pixels in
 * and Left after a drag of 10 pixels either way, which move 9 pixels here; the
 * corners beyond that. One reading, not built: Down at the bottom with no move
 * laid the text out anew with a scroll bar at the same size of the window. In
 * each reading the press lay one row inside the side, on the frame 4 pixels
 * wide; here the limit is the row where the side lay at the press, so an arrow
 * moves the bottom only where it would lie above that row, or the top only
 * where it would lie below it, not on it. Not measured: a press
 * deeper inside the frame.
 */
export function stepTopicFrame(
  hold: FrameHold,
  step: Point,
  room: Box,
): { hold: FrameHold; box: Box } {
  // A side that joins lay where it was taken hold of: nothing of it is
  // held yet, see getFrameDelta(), and its step is not kept.
  const before = getHeldSidesWay(hold, room);
  const pointerBy = hold.pointerBy ?? hold.by;
  if (isRefusedAtSide(hold.handle, step, before, pointerBy)) {
    return { hold: { ...hold, pointerBy }, box: getHeldBox(hold, room) };
  }
  const { handle, by, kept } = getFrameKeyStep(hold.handle, step);
  const joined = {
    x: handle.horizontal !== hold.handle.horizontal,
    y: handle.vertical !== hold.handle.vertical,
  };
  const start = {
    x: hold.start.x + (joined.x ? hold.by.x : 0),
    y: hold.start.y + (joined.y ? hold.by.y : 0),
  };
  const pointer = {
    x: pointerBy.x - (joined.x ? hold.by.x : 0),
    y: pointerBy.y - (joined.y ? hold.by.y : 0),
  };
  const box = resizeTopicWindow(
    hold.box,
    handle,
    limitFrameDrag(
      hold.box,
      handle,
      { x: before.x + by.x, y: before.y + by.y },
      room,
    ),
  );
  const moved = getFrameDelta(hold.box, box, handle);
  return {
    hold: {
      handle,
      box: hold.box,
      by: {
        x: handle.horizontal === 'middle' ? hold.by.x : moved.x,
        y: handle.vertical === 'middle' ? hold.by.y : moved.y,
      },
      start: {
        x: start.x - (kept.x ? moved.x - pointer.x : 0),
        y: start.y - (kept.y ? moved.y - pointer.y : 0),
      },
      pointerBy: {
        x: kept.x ? moved.x : pointer.x,
        y: kept.y ? moved.y : pointer.y,
      },
    },
    box,
  };
}

/**
 * Returns whether an arrow at the top or the bottom side held alone moves
 * nothing: where the side would lie on the row where it lay at the press or
 * outward of it, but for a step outwards that goes no further than the pointer
 * put the side, given how far the sides lie and how far the pointer put them.
 */
function isRefusedAtSide(
  handle: FrameHandle,
  step: Point,
  before: Point,
  pointerBy: Point,
): boolean {
  const inward = getInward(handle);
  const next = -inward * (before.y + step.y);
  return (
    inward !== 0 &&
    step.y !== 0 &&
    next >= 0 &&
    !(inward * step.y < 0 && next <= -inward * pointerBy.y)
  );
}

/**
 * Returns which way the side held alone at the top or the bottom lies
 * inwards: down for the top, up for the bottom, else nowhere.
 */
function getInward({ horizontal, vertical }: FrameHandle): number {
  if (horizontal !== 'middle') {
    return 0;
  }
  return { top: 1, bottom: -1, middle: 0 }[vertical];
}

/**
 * Returns how far the sides held have moved from where the frame was taken
 * hold of: no further than to the least size or the room's edge, where the
 * pointer may have gone on.
 */
function getHeldSidesWay(hold: FrameHold, room: Box): Point {
  return getFrameDelta(hold.box, getHeldBox(hold, room), hold.handle);
}

/**
 * Returns the window's box while its frame is held, see FrameHold.
 */
function getHeldBox(hold: FrameHold, room: Box): Box {
  return resizeTopicWindow(
    hold.box,
    hold.handle,
    limitFrameDrag(hold.box, hold.handle, hold.by, room),
  );
}

/**
 * Returns the place of a window of the help kept inside the given room:
 * moved left and up as far as needed for its right and lower edges, but
 * never past the room's left and upper edges.
 *
 * Measured in Windows 95 Paint: Topics Found, opened from a topic's
 * Related Topics button, lay pushed to the screen's right edge (one
 * reading); Help Topics opened pushed in the same way, see
 * getPushedHelpTopicsPlace(). The topic window is not pushed: it opens at
 * its own place each time, also after it was left beyond an edge.
 */
export function keepHelpWindowInRoom(box: Box, room: Box): Point {
  return {
    x: Math.max(room.x, Math.min(box.x, room.x + room.width - box.width)),
    y: Math.max(room.y, Math.min(box.y, room.y + room.height - box.height)),
  };
}

/**
 * The key under which the application remembers where Help Topics was
 * left, from the corner of the room.
 */
export const HELP_TOPICS_PLACE_KEY = 'paint.helpTopicsPlace';

/**
 * Returns where Help Topics was left in an earlier visit, from the corner
 * of the room, or nothing when that cannot be read.
 *
 * Measured in Windows 95 Paint: Help Topics opens where it was dragged to
 * also after Paint was closed and started again (2 of 2).
 */
export function getStoredHelpTopicsPlace(
  storage: Storage | null = getLocalStorage(),
): Point | undefined {
  try {
    const value: unknown = JSON.parse(
      storage?.getItem(HELP_TOPICS_PLACE_KEY) ?? '',
    );
    const { x, y } = (value ?? {}) as Record<string, unknown>;
    return Number.isInteger(x) && Number.isInteger(y)
      ? { x: x as number, y: y as number }
      : undefined;
  } catch {
    // The storage is not available, or it holds something else.
    return undefined;
  }
}

/**
 * Remembers where Help Topics was left, from the corner of the room, see
 * getStoredHelpTopicsPlace().
 */
export function storeHelpTopicsPlace(
  place: Point,
  storage: Storage | null = getLocalStorage(),
): void {
  try {
    storage?.setItem(HELP_TOPICS_PLACE_KEY, JSON.stringify(place));
  } catch {
    // The storage is full or not allowed: the place is not remembered.
  }
}

/**
 * Returns the place a window lies at now if it was moved from where it
 * opened, else nothing.
 */
export function getMovedPlace(
  opened: Point | undefined,
  now: Point | undefined,
): Point | undefined {
  return now && (now.x !== opened?.x || now.y !== opened.y) ? now : undefined;
}

/**
 * Returns where Help Topics opens: where it was left, else at its own
 * place, see HELP_TOPICS_PLACE, kept inside the room either way, see
 * keepHelpWindowInRoom(), so that a place left in a larger room does not
 * lie outside a smaller one.
 */
export function getHelpTopicsPlace(
  left: Point | undefined,
  room: Box,
  size: Size,
): Point {
  return keepHelpWindowInRoom(
    { ...(left ?? getOwnHelpTopicsPlace(room)), ...size },
    room,
  );
}

/**
 * Returns Help Topics' own place in the room, see HELP_TOPICS_PLACE.
 */
function getOwnHelpTopicsPlace(room: Box): Point {
  const own = fromScreen(HELP_TOPICS_PLACE);
  return { x: room.x + own.x, y: room.y + own.y };
}

/**
 * Returns the place that Help Topics keeps as it opens: the one it opens
 * at, see getHelpTopicsPlace(), when it had to be pushed into the room
 * from where it was left, else nothing.
 *
 * Measured in Windows 95 Paint: Help Topics grown to the size of the
 * Find tab near the screen's edge keeps its corner and may reach past
 * the edges while it is open (2 of 2); at its next opening it lies pushed
 * left and up just as far as it must to fit, its bottom 4 rows above the
 * task bar (2 of 2, and at three more places), and that place is kept for
 * the openings after, on every tab, also where the window would fit at
 * the place it had before (2 of 2; at a smaller screen too, which stored
 * the pushed place, 1 reading).
 */
export function getPushedHelpTopicsPlace(
  left: Point | undefined,
  room: Box,
  size: Size,
): Point | undefined {
  return getMovedPlace(
    left ?? getOwnHelpTopicsPlace(room),
    getHelpTopicsPlace(left, room, size),
  );
}

/**
 * Returns the topics that the topic window's Back goes through after a
 * topic is shown: the topics shown in this session, the last one shown
 * last.
 *
 * Measured in Windows 95 Paint: Back goes to the topic shown before and
 * takes the one it left from the list, with no way forward (rectangle,
 * ellipse, straight line, then Back grey); choosing a font shows the topic
 * anew and counts as one more.
 */
export function addToHistory(
  history: readonly string[],
  topic: string,
): string[] {
  return [...history, topic];
}

/**
 * Returns the history after Back, or nothing where Back is grey: with no
 * topic before the one shown.
 *
 * Measured in Windows 95 Paint: Back is grey at the start of each session
 * and at the first topic, where B does nothing.
 */
export function goBack(history: readonly string[]): string[] | undefined {
  return history.length > 1 ? history.slice(0, -1) : undefined;
}
