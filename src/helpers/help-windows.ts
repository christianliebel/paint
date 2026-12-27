import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { ContentsButton } from './help-contents';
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
 * frame to the corner of its own.
 *
 * Measured in Windows 95 Paint: its frame at (227, 176), 294 by 238
 * pixels, with Help Topics at (200, 50) (one reading).
 */
export const TOPICS_FOUND_OFFSET: Readonly<Point> = { x: 27, y: 126 };
export const TOPICS_FOUND_SIZE: Readonly<Size> = { width: 294, height: 238 };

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
): number {
  const fitted = TOPIC_WINDOW.textTop + textHeight + TOPIC_WINDOW.textBottom;
  return Math.max(
    TOPIC_WINDOW.textTop + TOPIC_WINDOW.textBottom,
    Math.min(fitted, TOPIC_WINDOW.maxHeight, roomHeight),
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
