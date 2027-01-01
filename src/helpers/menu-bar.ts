import type { MenuEntry, MenuSeparator } from '../models/menu';
import type { Point } from '../models/point';
import { getKeyLetter } from './key-letter';
import { getMenuKeyResult } from './menu-keys';
import { isHelpKey } from './help-keys';

type Entries = (MenuEntry | MenuSeparator)[];

/**
 * Where the menu bar stands: which item of the bar is marked, whether its
 * menu is open, what is highlighted in it, and whether a sub menu of one of
 * its entries shows.
 */
export interface MenuBarState {
  /**
   * The item of the bar that is marked, or whose menu is open, or -1 while
   * the bar is not active.
   */
  item: number;
  /**
   * Whether the menu of the item is open. Without it, the bar is only
   * active: the item is marked, and the keys belong to the bar.
   */
  open: boolean;
  /**
   * The highlighted entry of the open menu, or -1.
   */
  highlight: number;
  /**
   * The entry of the open menu whose sub menu shows, or -1.
   */
  sub: number;
  /**
   * The highlighted entry of the sub menu, or -1.
   */
  subHighlight: number;
  /**
   * Whether a key opened the sub menu, or the pointer has been in it, see
   * escapeMenu() and backOnSubMenuEntry().
   */
  subActive: boolean;
  /**
   * The entry of the sub menu that the pointer left last, -1 for none, or
   * undefined while the pointer is in the sub menu or has gone on from it,
   * see leaveMenuBarEntry() and backOnSubMenuEntry().
   */
  subLeft?: number;
  /**
   * Whether the first Esc (or Left) highlights the first entry of the sub
   * menu instead of closing it, see escapeMenu().
   */
  subEscapeHighlights?: boolean;
  /**
   * Whether the pointer has gone out of the menus through the sub menu, or
   * the keys opened the sub menu, so that the pointer comes
   * back onto that entry from outside, see backOnSubMenuEntry().
   */
  subPointerAway?: boolean;
  /**
   * The key that makes the bar active at its release, pressed while the
   * bar was not active and before any other key.
   */
  armed?: 'Alt' | 'F10';
  /**
   * Whether the release of the left button on the open item closes its
   * menu: the button was pressed on it while the menu was open already.
   */
  closeAtRelease?: boolean;
  /**
   * When the press of the left button that opened the menu came, as the
   * time stamp of its event, see DOUBLE_CLICK_TIME.
   */
  openedAt?: number;
  /**
   * Where the press of the left button that opened the menu came, in the
   * page's pixels, see DOUBLE_CLICK_BOX.
   */
  openedFrom?: Point;
  /**
   * The item whose menu a finger opened by entering it, before the finger's
   * press on it, see pressMenuBarItem(). Only a finger sets it, see
   * enterMenuBarItem(), and it does not outlive that finger's touch, see
   * endMenuBarPointer().
   */
  touchOpened?: number;
}

/**
 * The bar while it is not active.
 */
export const MENU_BAR_OFF: MenuBarState = {
  item: -1,
  open: false,
  highlight: -1,
  sub: -1,
  subHighlight: -1,
  subActive: false,
};

/**
 * How long the pointer rests on an entry before its sub menu opens, and
 * on another entry before an open sub menu closes, in milliseconds.
 *
 * Measured in Windows 95 Paint, on View > Zoom: the pointer moved by one
 * pixel onto Zoom, the sub menu was still closed in pictures taken from
 * 351 to 404 and from 379 to 441 ms after the move (each picture is taken
 * somewhere in its span) and open in pictures from 399 to 455, 400 to 436
 * and 408 to 462 ms: it opens between 0.38 and 0.44 s after the pointer
 * arrives. Moved from Zoom onto View Bitmap, it was still open in a picture
 * from 358 to 416 ms and closed in one from 400 to 463 ms. Moved from Zoom
 * (back from the sub menu) onto Status Bar, View Bitmap or the grey Text
 * Toolbar, it closed between 233 and 342 ms, 307 and 441 ms, 300 and
 * 433 ms, 309 and 440 ms, 213 and 277 ms, 304 and 434 ms after the last
 * move of the pointer (from the last picture with it to the first without
 * it, one window for each run): the time varies from run to run, and one
 * delay inside of most of these readings is taken for both.
 *
 * Read again without pictures on the way, by where things end: the pointer
 * rested on Zoom for a given time and then stepped onto the menu's frame,
 * and the sub menu had opened in 0 of 10 runs after 250 to 400 ms, 4 of 10
 * after 425 ms, 10 of 10 after 450 ms, 9 of 10 after 500 ms and 10 of 10
 * after 550 to 650 ms: it opens about 425 ms (give or take 25 ms) after
 * the pointer arrives, 400 ms and a tick of the system's timer of 55 ms. A
 * click on the sub menu's place a given time after Zoom lost its highlight
 * found it still open after 300 ms (0 of 10 closed), closed in 4 of 11
 * after 350 ms and closed from 375 ms on: it goes about 360 ms (give or
 * take 15 ms) after the highlight, which may look shorter than it is, as
 * the click ends the wait. Readings of about 0.6 s, taken with pictures of
 * the screen one after another, came from the pictures slowing Windows.
 * The application uses this one delay of 400 ms for opening and closing.
 */
export const SUB_MENU_DELAY = 400;

/**
 * How long after the press that opened a menu a press on its item counts as
 * the second one of a double click, in milliseconds: the menu stays open.
 *
 * Measured in Windows 95 Paint, two presses on View timed from press to
 * press (five to ten tries per time): up to 495 ms the menu stayed open
 * after the second click every time, nothing highlighted, the same pixels
 * as after one click; at 500 ms open 7 times of 10, at 505 ms once of 5,
 * at 510 ms once of 10, from 515 ms closed every time, the bar not active.
 * The spread around 500 ms is the time a press takes to arrive. That
 * Windows had no double-click time of its own set, so this is its default.
 * Measured in Windows 95 Paint as well: the picture (two presses of the
 * Polygon tool closed it at 480 ms, not at 520 ms; 2 of 2 each), the icon
 * of the title bar and a colour well use the same 500 ms.
 */
export const DOUBLE_CLICK_TIME = 500;

/**
 * How far the second press of a double click on an item of the bar may lie
 * from the first, in pixels, from the first press's place: a box of 4 x 4
 * pixels from 2 to the left and above to 1 to the right and below. A
 * second press outside of it closes the menu, though it lies on the item.
 *
 * Measured in Windows 95 Paint: with the pointer moved between two quick
 * presses on View, by -2, -1, 0 and +1 columns the menu stayed open, by -3,
 * +2, +3, +6 and +12 it closed (three tries each); by -2, -1 and +1 rows it
 * stayed open, by -3, +2 and +3 it closed. Moves in both directions at
 * once: the four corners of the box stayed open, one step further out on
 * each diagonal closed (three tries each), so it is the box that the two
 * ranges span. The readings are in pixels of the screen at its own size;
 * here they are the page's pixels, whatever the zoom of the page. The box
 * lies around the first press, also when the pointer moved before its
 * release: moved while held and pressed again at the release, the menu
 * stayed open at +1 and -1 columns and at -2 columns or rows, and closed at
 * +2 columns or rows and at 5 columns either way; moved by 2 or 5 columns
 * either way and pressed again at the first press's place, it stayed open
 * (three tries each). Not measured: a move of 1 pixel and the second press
 * back at the first press's place.
 */
export const DOUBLE_CLICK_BOX = { left: 2, top: 2, right: 1, bottom: 1 };

/**
 * Returns whether a second press lies within DOUBLE_CLICK_BOX around the
 * first. Without the places, it counts as one at the same place.
 */
function isNearFirstPress(first?: Point, second?: Point): boolean {
  if (!first || !second) {
    return true;
  }
  const dx = second.x - first.x;
  const dy = second.y - first.y;
  const { left, top, right, bottom } = DOUBLE_CLICK_BOX;
  return dx >= -left && dx <= right && dy >= -top && dy <= bottom;
}

/**
 * What follows from an input: the new state, and the entry that is chosen,
 * if one is.
 */
export interface MenuBarStep {
  state: MenuBarState;
  choose?: MenuEntry;
}

/**
 * The parts of a key event that decide what it does to the menu bar.
 */
export type MenuBarKey = Pick<
  KeyboardEvent,
  'key' | 'code' | 'altKey' | 'ctrlKey' | 'metaKey'
> &
  Partial<Pick<KeyboardEvent, 'repeat' | 'shiftKey'>>;

/**
 * Returns whether an entry opens a sub menu.
 */
const hasSubMenu = (entry: MenuEntry | MenuSeparator | undefined): boolean =>
  !!entry && !('separator' in entry) && !!entry.entries;

/**
 * The parts of the state that describe the sub menu, while none shows.
 */
const NO_SUB: Pick<
  MenuBarState,
  | 'sub'
  | 'subHighlight'
  | 'subActive'
  | 'subLeft'
  | 'subEscapeHighlights'
  | 'subPointerAway'
> = {
  sub: -1,
  subHighlight: -1,
  subActive: false,
  subLeft: undefined,
  subEscapeHighlights: undefined,
  subPointerAway: undefined,
};

/**
 * Returns the entries of the menu of an item of the bar.
 */
const entriesOf = (menus: MenuEntry[], item: number): Entries =>
  menus[item]?.entries ?? [];

/**
 * Returns the first entry of a menu that is not a separator.
 */
const firstEntry = (entries: Entries): number =>
  entries.findIndex((entry) => !('separator' in entry));

/**
 * Returns the bar with the menu of the given item open: with nothing
 * highlighted, as the mouse opens it, or with its first entry highlighted,
 * as the keys open it.
 */
function openMenu(
  menus: MenuEntry[],
  item: number,
  byKey: boolean,
): MenuBarState {
  return {
    ...MENU_BAR_OFF,
    item,
    open: true,
    highlight: byKey ? firstEntry(entriesOf(menus, item)) : -1,
  };
}

/**
 * Returns the index of the item of the bar whose mnemonic a key types, or
 * -1. The letter counts as in a dialog, see getKeyLetter().
 */
export function getMenuBarItem(
  menus: MenuEntry[],
  key: Pick<KeyboardEvent, 'key' | 'code'>,
): number {
  const letter = getKeyLetter(key);
  return letter
    ? menus.findIndex(({ mnemonic }) => mnemonic?.toLowerCase() === letter)
    : -1;
}

/**
 * Returns what a press of the left button on an item of the bar does.
 *
 * Measured in Windows 95 Paint: the PRESS opens the item's menu, with
 * nothing highlighted, also while the bar was made active by Alt; its
 * release changes nothing. Pressed again on the item of the open menu, the
 * menu stays open while the button is held and closes at the release, see
 * releaseMenuBarItem(), unless the press is the second one of a double
 * click, see DOUBLE_CLICK_TIME and DOUBLE_CLICK_BOX: then the menu stays
 * open after the release as well. The time is that of the press's event;
 * without one, no press counts as the second one of a double click. The
 * place is the press's place on the page.
 *
 * The application's own: only the presses of a mouse and a pen make a
 * double click. A second tap of a finger on the open item closes the menu,
 * however quickly it follows the first.
 */
export function pressMenuBarItem(
  state: MenuBarState,
  menus: MenuEntry[],
  item: number,
  time = Number.NaN,
  pointerType = 'mouse',
  place?: Point,
): MenuBarState {
  // A time that is no number makes no double click.
  const clickTime = pointerType === 'touch' ? Number.NaN : time;
  if (state.open && state.item === item) {
    // The application's own: a finger has no hover. Touching another item
    // while a menu is open enters it first, which opens its menu; the press
    // of that touch opens it, as the mouse's press on a closed item does,
    // and does not close it again at the release.
    const opensIt = state.touchOpened === item;
    const isDoubleClick =
      clickTime - (state.openedAt ?? Number.NaN) < DOUBLE_CLICK_TIME &&
      isNearFirstPress(state.openedFrom, place);
    return {
      ...state,
      closeAtRelease: !opensIt && !isDoubleClick,
      openedAt: undefined,
      openedFrom: undefined,
      touchOpened: undefined,
      armed: undefined,
    };
  }
  return {
    ...openMenu(menus, item, false),
    openedAt: clickTime,
    openedFrom: place,
  };
}

/**
 * Returns what the release of the left button on an item of the bar does:
 * it closes the open menu if the button was pressed on the item of the menu
 * that was open, see pressMenuBarItem(), also when it was moved to another
 * item before. Measured in Windows 95 Paint: the bar is not active
 * afterwards; pressed again on View's open menu, moved to Image (whose menu
 * opened meanwhile) and released there, everything closed as well, while a
 * press that opened View and was released on Image left Image open.
 */
export function releaseMenuBarItem(state: MenuBarState): MenuBarState {
  // A finger lifted on the bar forgets the item it entered: its next tap
  // there closes the menu.
  return state.closeAtRelease ? MENU_BAR_OFF : endMenuBarPointer(state);
}

/**
 * Returns the state of the bar once a pointer has been lifted or its touch
 * was called off, wherever on the page that happened. The application's
 * own: what a finger's enter left for its own press (see enterMenuBarItem())
 * does not outlive the touch. Otherwise a finger slid from one item to the
 * next and lifted in the menu, on a grey entry for example, would leave it
 * behind, and the next tap or click on the open menu's item would not close
 * the menu.
 */
export function endMenuBarPointer(state: MenuBarState): MenuBarState {
  return state.touchOpened === undefined
    ? state
    : { ...state, touchOpened: undefined };
}

/**
 * Returns what the pointer entering an item of the bar does.
 *
 * Measured in Windows 95 Paint: while no menu is open and the bar is not
 * active, nothing: no frame, no colour, the status bar keeps its text. With
 * a menu open, the item's menu opens at once, nothing highlighted, also
 * while the button is held after a press on another item. With the bar
 * made active by Alt, the mark moves to the item and no menu opens. A
 * press on the item of the open menu that moves on still closes everything
 * at its release, see releaseMenuBarItem().
 */
export function enterMenuBarItem(
  state: MenuBarState,
  menus: MenuEntry[],
  item: number,
  pointerType = 'mouse',
): MenuBarState {
  if (state.item < 0 || state.item === item) {
    return state;
  }
  return state.open
    ? {
        ...openMenu(menus, item, false),
        closeAtRelease: state.closeAtRelease,
        touchOpened: pointerType === 'touch' ? item : undefined,
      }
    : { ...state, item };
}

/**
 * Returns what the pointer does when it highlights an entry: in the menu
 * (level 0) or in the sub menu (level 1). The second value says whether the
 * delay of the sub menu starts again, see SUB_MENU_DELAY.
 *
 * Measured in Windows 95 Paint: the pointer highlights the entry under it,
 * a grey one as well. On another entry of the menu, the highlight moves at
 * once while an open sub menu stays until the delay has passed. Back on the
 * entry of the sub menu before it closed (after about 0.13 s on View
 * Bitmap), the sub menu had closed 0.15 s later and was open again 0.76 s
 * later: it closes at once and opens again after the delay (one reading).
 * While the sub menu still shows, the keys act in the menu, from the entry
 * the pointer is on, see isKeyForSubMenu().
 */
export function highlightMenuBarEntry(
  state: MenuBarState,
  level: 0 | 1,
  index: number,
): [MenuBarState, boolean] {
  if (level === 1) {
    // Zoom is highlighted again while the pointer is in its sub menu, so
    // the delay that began on another entry does not close it. Not
    // measured: the pointer that crosses View Bitmap into the sub menu.
    return [
      {
        ...state,
        highlight: state.sub,
        subHighlight: index,
        subActive: true,
        subLeft: undefined,
        subPointerAway: false,
      },
      false,
    ];
  }
  if (index === state.highlight) {
    return [index === state.sub ? backOnSubMenuEntry(state) : state, false];
  }
  const closes = index === state.sub;
  return [
    {
      ...state,
      highlight: index,
      ...(closes ? NO_SUB : {}),
    },
    true,
  ];
}

/**
 * Returns what the pointer does when it comes back onto the entry whose sub
 * menu shows: from the sub menu, or from outside of the menus.
 *
 * Measured in Windows 95 Paint, on View > Zoom: the pointer moved into the
 * sub menu (Normal Size highlighted) and back onto Zoom, Normal Size stays
 * highlighted and the keys stay with the sub menu: Down then highlights
 * Large Size in it (two runs). The pointer leaves the entry of the sub menu
 * on its way, see leaveMenuBarEntry(), so its highlight comes back here.
 * Moved out of the sub menu onto the picture first and from there back
 * onto Zoom, nothing is highlighted in the sub menu (two runs). With the
 * sub menu opened by keys (Alt, V, Z: Normal Size highlighted) and the
 * pointer moved from the tool box onto Zoom, Normal Size is no longer
 * highlighted, and the sub menu stays (two runs). The highlight of the
 * sub menu comes back only when the pointer went from its entry straight
 * onto Zoom, as above, where the moves of 8 pixels skipped the sub menu's
 * frame: back in steps of 1 or 2 pixels across that frame, with the sub
 * menu opened by a rest on Zoom or under the pointer that had left Zoom
 * (see leaveMenuBarEntry()), nothing is highlighted in the sub menu,
 * which stays open, and the status bar is empty (two runs of each). Then
 * Esc and Left highlight Normal Size, and the second Esc closes the sub
 * menu; Right opens Image's menu; Enter changes nothing, and Esc then
 * highlights Normal Size; Down highlights Normal Size, the next Esc changes
 * nothing and the one after closes the sub menu; Up highlights Show
 * Thumbnail, and Esc then Normal Size; the letter of an entry of the sub
 * menu chooses it (two runs of each, the sub menu opened by a rest on Zoom;
 * the first Esc the same in two runs with the sub menu opened under the
 * pointer that had left Zoom). See leaveSubMenuEntryForFrame().
 *
 * Whether the first Esc then highlights the sub menu's first entry, see
 * escapeMenu(), changes each time the pointer leaves the sub menu and each
 * time it comes back onto Zoom from outside of the menus: that is how the
 * measured cases go (two runs of each). The pointer back from the sub menu
 * onto Zoom, from Normal Size out onto the picture, and the sub menu opened
 * by keys with the pointer then onto Zoom: the first Esc highlights Normal
 * Size, also after Down has highlighted an entry in it. Out onto the
 * picture and back onto Zoom, the sub menu opened by keys with the pointer
 * through Zoom and the sub menu out onto the picture, and with the pointer
 * never in the sub menu: the first Esc closes it. Not measured, decided
 * here by that rule alone: the pointer back in the sub menu after it came
 * from the picture onto Zoom (the first Esc closes it); the pointer in a
 * sub menu opened by keys after it came onto Zoom (the first Esc
 * highlights the first entry); into the sub menu, straight back onto Zoom
 * and then out of the menu to the left (the first Esc highlights the first
 * entry); the sub menu opened by keys, the pointer onto Zoom, into the sub
 * menu and straight back (the first Esc closes it); the sub menu opened by
 * keys and a click on Zoom (the first Esc highlights the first entry); and
 * more turns than these.
 */
function backOnSubMenuEntry(state: MenuBarState): MenuBarState {
  const { subActive, subLeft, subPointerAway } = state;
  if (!subActive) {
    return subLeft === undefined ? state : { ...state, subLeft: undefined };
  }
  if (subPointerAway) {
    return {
      ...state,
      subHighlight: -1,
      subPointerAway: false,
      subEscapeHighlights: !state.subEscapeHighlights,
    };
  }
  if (subLeft === undefined) {
    return state;
  }
  return {
    ...state,
    subHighlight: subLeft >= 0 ? subLeft : state.subHighlight,
    subLeft: undefined,
    subEscapeHighlights: !state.subEscapeHighlights,
  };
}

/**
 * Returns what the pointer does when it comes onto a separator of the menu
 * (level 0), the one with the given index: nothing is highlighted, an open
 * sub menu closes, and the status bar is empty, while the keys count from
 * the separator's place.
 *
 * Measured in Windows 95 Paint, two runs of each: from Zoom, its sub menu
 * open, up onto the separator above it, the sub menu had closed in the first
 * picture, 160 to 210 ms after the move: it closes at once. The same on the
 * separator reached from outside of the menu on the left, from the right
 * above the sub menu, from the sub menu's top frame, along the menu's left
 * frame column, and from Status Bar; in Edit's menu from Cut and from the
 * grey Repeat. Then Down highlights Zoom without opening its sub menu, Up
 * Status Bar, Right opens Image's menu, Enter closes all and chooses
 * nothing, Esc closes the menu; Down and Up the entries below and above
 * Edit's two separators and File's first one as well. On Edit's two
 * separators, Enter and the letter of a grey entry (T, Cut) close all and
 * choose nothing, Esc closes the menu, and F opens Paste From's dialog (two
 * runs of each); the keys after File's separator are not measured: they act
 * as after the others here. From the separator out of the menu to the left,
 * the place is gone: Down highlights the first entry, Up the last; out to
 * the left, up outside of the menu and onto Tool Box, Down highlights Color
 * Box. From Zoom onto the menu's left frame column and up along it to the
 * separator's row, Down and Up give the first and the last entry as well;
 * and from the separator out to the right, onto the left or the right frame
 * side, or up through the entries over View's title: Down the first, Up the
 * last (two runs of each), see leaveMenuBarEntry(); the same from Edit's two
 * separators out to the left and to the right: Down highlights Undo, Up
 * Paste From (two runs of each). Not measured: a separator of a sub menu,
 * and Enter after the separator in a menu opened by keys.
 */
export function reachMenuBarSeparator(
  state: MenuBarState,
  index: number,
): MenuBarState {
  // Further moves on the separator leave the bar as it is: nothing but
  // the pointer makes a separator the place, and that closes the sub menu.
  return state.highlight === index
    ? state
    : { ...state, ...NO_SUB, highlight: index };
}

/**
 * Returns what the pointer does when it leaves an entry for a place that is
 * no entry, outside of the menus, or a place of the frame (onto the frame of
 * the menu, level 0 only). For a separator see reachMenuBarSeparator().
 *
 * Measured in Windows 95 Paint: the highlight goes away, and the status bar
 * is empty. Out of View's menu on any side (up over its own title, out of
 * its bottom, to the left, Status Bar also to the right) and onto any side
 * of its frame, Zoom or Status Bar loses its highlight, while the menu stays
 * open; Down then highlights the first entry, Up the last (two runs of
 * each). Zoom's sub menu stays a moment longer, as when the pointer moves on
 * to another entry, see highlightMenuBarEntry(): from the sub menu up its
 * top frame onto the menu's right frame above it, Zoom lost its highlight at
 * once and the sub menu went a moment later (two runs), after the delay
 * of the sub menus, see SUB_MENU_DELAY. Only the pointer that goes out of
 * the menus through the sub menu keeps Zoom highlighted and the sub menu
 * shown (two runs): leaving the sub menu takes only the highlight in it.
 * The window of the sub menu, its frame included, lies over the menu's
 * right frame where the two meet: the pointer on the sub menu's left frame
 * keeps Zoom highlighted, also going down it below the menu (two runs);
 * see enterSubMenuWindow().
 *
 * Whether Zoom's sub menu comes up depends on how long the pointer was on
 * Zoom, not on where it goes: the delay counts from the pointer's arrival
 * on Zoom, see SUB_MENU_DELAY, and a leave for anything but the sub menu
 * clears Zoom whatever the side. Measured in Windows 95 Paint, from Zoom at
 * the right end of its row: left within 0.05 or 0.2 s, by steps of 1 or 2
 * pixels 25 ms apart or by one jump, to the right above, below or beyond
 * the sub menu's place, or down: nothing highlighted, the sub menu never
 * shows (one run of each). After 0.5 s the sub menu is up before the
 * pointer goes (one run of each). After 0.33 s and then out through the
 * frame's right columns, the delay ends while the pointer is on its way: in
 * steps 25 ms apart, above or below the sub menu's place or onto it, Zoom
 * stayed highlighted and the sub menu showed, with Normal Size highlighted
 * where it lay under the pointer (two runs of each); along Zoom's row
 * beyond the sub menu's place, one run gave the sub menu and the other
 * nothing; in steps 50 ms apart, with the sub menu not up yet when the
 * pointer came onto the frame's column past it, Zoom lost its highlight and
 * the sub menu never showed (three runs of four; in the fourth it was up in
 * time); onto that column at a row the sub menu does not cover, Zoom lost
 * its highlight (two runs). After 0.33 s and one jump out of the menu,
 * nothing; straight down through View Bitmap and out of the menu, nothing
 * (two runs of each). Not measured: the pointer that jumps from Zoom with
 * its sub menu shown out to the right or the upper right without passing
 * through the sub menu (it clears Zoom here); and leaving an entry while
 * the sub menu of another one still waits for its delay (that sub menu
 * closes after the delay here).
 *
 * The pointer that leaves the sub menu for outside of the menus leaves its
 * entry in the sub menu (level 1) and the entry that holds the sub menu
 * (level 0) at once; the one that goes straight back onto that entry
 * leaves only the first, see backOnSubMenuEntry(). Measured in Windows 95
 * Paint: from Normal Size out onto the picture and back onto Zoom, nothing
 * is highlighted in the sub menu, Down highlights its first entry, and the
 * first Esc closes the sub menu (two runs).
 */
export function leaveMenuBarEntry(
  state: MenuBarState,
  level: 0 | 1,
  ontoFrame = false,
): MenuBarState {
  if (level === 1) {
    return {
      ...state,
      subHighlight: -1,
      subLeft: state.subHighlight >= 0 ? state.subHighlight : -1,
    };
  }
  if (
    !ontoFrame &&
    state.sub >= 0 &&
    state.sub === state.highlight &&
    state.subLeft !== undefined
  ) {
    return {
      ...state,
      subLeft: undefined,
      subPointerAway: state.subActive,
      subEscapeHighlights: !state.subEscapeHighlights && state.subActive,
    };
  }
  return { ...state, highlight: -1 };
}

/**
 * Returns what the pointer does when it leaves an entry of the sub menu for
 * no entry: for the sub menu's frame, a separator in it, or outside of the
 * menus. The highlight in the sub menu goes and does not come back when
 * the pointer goes on onto the entry that holds the sub menu, see
 * backOnSubMenuEntry(); leaving for another entry, see leaveMenuBarEntry().
 */
export function leaveSubMenuEntryForFrame(state: MenuBarState): MenuBarState {
  return { ...state, subHighlight: -1, subLeft: -1 };
}

/**
 * Returns what the pointer does when it comes into the window of the sub
 * menu, onto its frame first: it is in the sub menu, so that going on out
 * of it keeps the entry that holds it highlighted, see leaveMenuBarEntry(),
 * also where it touched no entry of the sub menu. Measured in Windows 95
 * Paint: Zoom left after 0.33 s through the menu's right columns, where the
 * sub menu then showed, and out of the sub menu above it: Zoom stays
 * highlighted and the sub menu shown, nothing highlighted in it (two runs).
 * Along Zoom's row in steps of 1 pixel, the sub menu shown, Zoom stays
 * highlighted up to the last column of the sub menu's left frame, and the
 * next column highlights Normal Size: no column has neither (two runs).
 */
export function enterSubMenuWindow(state: MenuBarState): MenuBarState {
  return state.sub >= 0 && state.subLeft === undefined
    ? { ...state, subLeft: -1 }
    : state;
}

/**
 * Returns the bar once the delay of the sub menus has passed: the sub menu
 * of the highlighted entry shows, with nothing highlighted, and any other
 * one is closed. See SUB_MENU_DELAY.
 */
export function passSubMenuDelay(
  state: MenuBarState,
  menus: MenuEntry[],
): MenuBarState {
  const entries = entriesOf(menus, state.item);
  const sub =
    state.open && hasSubMenu(entries[state.highlight]) ? state.highlight : -1;
  return sub === state.sub ? state : { ...state, ...NO_SUB, sub };
}

/**
 * Returns what a click on an entry of the menu does: the sub menu of an
 * entry that has one opens at once. Measured in Windows 95 Paint, on Zoom:
 * open in the first picture, taken within 61 ms of the click, nothing
 * highlighted in it.
 */
export function clickMenuBarEntry(
  state: MenuBarState,
  menus: MenuEntry[],
  index: number,
): MenuBarState {
  return hasSubMenu(entriesOf(menus, state.item)[index])
    ? { ...state, highlight: index, sub: index, subHighlight: -1 }
    : state;
}

/**
 * Returns what the release of the left button on an entry does: it chooses
 * an entry that can be chosen and closes the bar.
 *
 * Measured in Windows 95 Paint: a press held on View, moved down and
 * released on Status Bar chose it. A click on a grey entry or on a
 * separator changes nothing, the menu stays open. The right button pressed
 * and released on an entry does nothing either, unlike in the menu of a
 * selection.
 */
export function releaseMenuBarEntry(
  state: MenuBarState,
  menus: MenuEntry[],
  level: 0 | 1,
  index: number,
  isEnabled: (entry: MenuEntry) => boolean,
): MenuBarStep {
  const top = entriesOf(menus, state.item);
  const entries =
    level === 1 ? ((top[state.sub] as MenuEntry)?.entries ?? []) : top;
  const entry = entries[index];
  if (!entry || 'separator' in entry || entry.entries || !isEnabled(entry)) {
    return { state };
  }
  return { state: MENU_BAR_OFF, choose: entry };
}

/**
 * Returns what the release of the left button outside of the bar and its
 * menus does after a press on them. Measured in Windows 95 Paint: pressed on
 * View, moved over the picture and released there, the menu closed, the
 * bar was not active, and nothing was drawn.
 */
export function releaseOutsideMenuBar(state: MenuBarState): MenuBarState {
  return state.open ? MENU_BAR_OFF : state;
}

/**
 * Returns what a press of a mouse button outside of the bar and its menus
 * does to the bar. The press does what it does anyway.
 *
 * Measured in Windows 95 Paint: the left button closes the menu, and a
 * click on the picture with the Pencil drew a dot, a click on a tool chose
 * it; with the bar made active by Alt, a press on the picture ended it and
 * drew a dot. The right button pressed and released on the picture with a
 * menu open did nothing at all: the menu stayed open, nothing was drawn,
 * see isMenuBarHoldingRightButton(). The same with the bar only made active
 * by Alt: File stayed marked at the press and at the release, nothing was
 * drawn, and one Esc then ended the bar (two runs). So it was on a tool, a
 * colour, the status bar, the grey square between the scroll bars and a
 * scroll bar's track: nothing was chosen, nothing scrolled, no menu opened,
 * and the bar stayed active (two runs each).
 *
 * The application's own: a press outside of the application, on the page
 * around it or in another application of the page, is not kept while the
 * bar is only active: it ends the bar and does what it does on the page.
 */
export function pressOutsideMenuBar(
  state: MenuBarState,
  button: number,
  inApp = true,
): MenuBarState {
  if (isMenuBarHoldingRightButton(state, button, inApp)) {
    return state;
  }
  return state.item < 0 ? { ...state, armed: undefined } : MENU_BAR_OFF;
}

/**
 * Returns whether a press of the right button outside of the menus is kept
 * from the rest of the application, see pressOutsideMenuBar(): with a menu
 * open anywhere on the page, with the bar only active only inside of the
 * application (inApp).
 */
export function isMenuBarHoldingRightButton(
  state: MenuBarState,
  button: number,
  inApp = true,
): boolean {
  return button === 2 && (state.open || (inApp && isMenuBarActive(state)));
}

/**
 * Returns what the bar does with a press outside of its menus: it keeps a
 * press of the right button from the rest of the page and from the
 * browser's menu, see isMenuBarHoldingRightButton(), unless the press is
 * heard only after it has gone through the page (late), as one beside the
 * application in a closed shadow root: that one it leaves alone, with the
 * bar as it is; any other press changes the bar, see pressOutsideMenuBar().
 */
export function getOutsidePress(
  state: MenuBarState,
  button: number,
  inApp: boolean,
  late: boolean,
): 'keep' | 'leave' | 'press' {
  if (!isMenuBarHoldingRightButton(state, button, inApp)) {
    return 'press';
  }
  return late ? 'leave' : 'keep';
}

/**
 * Returns what a key does while the bar is not active: Alt and F10 make it
 * active at their release, Alt with the mnemonic of an item opens its menu.
 *
 * Measured in Windows 95 Paint: nothing happens at the press of Alt or F10;
 * at the release the bar is active with File marked, as an open menu's
 * item, and no menu opens. Shift+F10 does what F10 does. Alt+V opens View
 * with its first entry highlighted; Alt+Q, which no item has, did nothing,
 * and the bar was not active afterwards.
 */
function getOffKeyStep(
  state: MenuBarState,
  menus: MenuEntry[],
  key: MenuBarKey,
  type: 'down' | 'up',
): MenuBarState {
  if (type === 'up') {
    return state.armed && key.key === state.armed
      ? { ...MENU_BAR_OFF, item: 0 }
      : state;
  }
  if (key.key === 'Alt' || key.key === 'F10') {
    return { ...state, armed: key.key };
  }
  const item =
    key.altKey && !key.ctrlKey && !key.metaKey
      ? getMenuBarItem(menus, key)
      : -1;
  return item >= 0
    ? openMenu(menus, item, true)
    : { ...state, armed: undefined };
}

/**
 * Returns the item of the bar next to the given one, going on at the other
 * end.
 */
const nextItem = (menus: MenuEntry[], item: number, step: 1 | -1): number =>
  (item + step + menus.length) % menus.length;

/**
 * Returns whether a key is Ctrl (or the Command key) with a letter, with or
 * without Shift, and without Alt, which makes it AltGr on many keyboards.
 * The letter counts as in a dialog, see getKeyLetter().
 */
const isCtrlLetter = (key: MenuBarKey) =>
  (key.ctrlKey || key.metaKey) && !key.altKey && !!getKeyLetter(key);

/**
 * Returns what a key does while the bar is active and no menu is open.
 *
 * Measured in Windows 95 Paint: Right and Left move the mark; Down, Up and
 * Enter open the marked item's menu with its first entry highlighted; the
 * mnemonic of an item opens its menu the same way, and a letter that is no
 * mnemonic ends the active bar; Esc ends it, and so does Alt, at its press.
 * No shortcut is carried out while the bar is active. Ctrl with a letter
 * ends it as a letter that is no mnemonic does, whether or not the letter
 * is a mnemonic: after Alt, Ctrl+Z left a dot that it would have undone,
 * Ctrl+V opened no View and pasted nothing; after F10, Ctrl+T ended the bar
 * and left the tool box showing; after Alt and after F10, Ctrl+Shift+Z
 * ended it and did nothing else. Every other key with Ctrl does nothing and
 * the bar stays active: after Alt and after F10, Ctrl+1, Ctrl+comma and
 * Ctrl+PgDn changed nothing (Ctrl+PgDn did not zoom in, as it does without
 * the bar), and one Esc then ended the bar. Ctrl alone, pressed and
 * released, kept the bar active. Also measured in Windows 95 Paint: F10 on
 * the bar made active by F10 ends it at its press, as Alt does; its release
 * and one Esc then changed nothing (2 of 2). After Alt, Ctrl+F5, Ctrl+Home
 * and Ctrl+Del each changed nothing and the bar stayed active (2 of 2
 * each). Not measured: the Command key, which acts as Ctrl here, as it
 * stands in for Ctrl in the shortcuts.
 *
 * The application's own rule: Left from File and Right from Help go on at
 * the other end of the bar. In Windows 95, the icon of Paint's own window
 * lies between them, whose menu is the browser's window here.
 */
function getActiveKeyStep(
  state: MenuBarState,
  menus: MenuEntry[],
  key: MenuBarKey,
): MenuBarState {
  switch (key.key) {
    case 'ArrowRight':
    case 'ArrowLeft':
      return {
        ...state,
        item: nextItem(menus, state.item, key.key === 'ArrowRight' ? 1 : -1),
      };
    case 'ArrowDown':
    case 'ArrowUp':
    case 'Enter':
      return openMenu(menus, state.item, true);
    case 'Escape':
    case 'Alt':
    case 'F10':
      return MENU_BAR_OFF;
  }
  if (isCtrlLetter(key)) {
    return MENU_BAR_OFF;
  }
  if (key.ctrlKey || key.metaKey || (!key.altKey && key.key.length !== 1)) {
    return state;
  }
  const item = getMenuBarItem(menus, key);
  return item >= 0 ? openMenu(menus, item, true) : MENU_BAR_OFF;
}

/**
 * Returns what Esc does in an open menu: one level at a time.
 *
 * Measured in Windows 95 Paint: Esc closes the sub menu, then the menu (its
 * item stays marked, the bar active), then the bar. After the pointer had
 * been in the sub menu and had left it, so that nothing in it was
 * highlighted, the first Esc highlighted the sub menu's first entry instead
 * of closing it (two runs). The same after the pointer had come back from
 * the sub menu onto its entry and Down had highlighted Large Size in it:
 * the first Esc highlighted Normal Size again, the second closed the sub
 * menu (two runs). When that happens, see backOnSubMenuEntry(). With the
 * pointer moved on from Zoom to another entry while the sub menu still
 * shows, Esc closes the menu, the sub menu with it (two runs).
 */
function escapeMenu(state: MenuBarState, menus: MenuEntry[]): MenuBarState {
  if (isKeyForSubMenu(state)) {
    if (state.subActive && state.subEscapeHighlights) {
      const entries = (entriesOf(menus, state.item)[state.sub] as MenuEntry)
        .entries as Entries;
      return {
        ...state,
        subHighlight: firstEntry(entries),
        subLeft: undefined,
        subEscapeHighlights: false,
      };
    }
    return { ...state, ...NO_SUB };
  }
  return { ...MENU_BAR_OFF, item: state.item };
}

/**
 * Returns the bar with the sub menu of the highlighted entry open, its
 * first entry highlighted, as Right and the mnemonic of the entry open it.
 */
function enterSubMenu(state: MenuBarState, menus: MenuEntry[]): MenuBarState {
  const entry = entriesOf(menus, state.item)[state.highlight] as MenuEntry;
  return {
    ...state,
    sub: state.highlight,
    subHighlight: firstEntry(entry.entries as Entries),
    subActive: true,
    subLeft: undefined,
    subEscapeHighlights: false,
    subPointerAway: true,
  };
}

/**
 * Returns what Left and Right do in an open menu.
 *
 * Measured in Windows 95 Paint: Right on an entry with a sub menu opens it
 * with its first entry highlighted, a grey one as well; Left closes it
 * again, the entry staying highlighted. Right on an entry without a sub
 * menu, and Right in the sub menu, open the next menu with its first entry
 * highlighted; Left in a menu opens the one before. With the sub menu
 * opened by the pointer resting on its entry, Right opened the next menu
 * (one reading), Left closed the sub menu, its entry staying highlighted
 * (two runs). With the pointer gone from the sub menu onto the picture,
 * nothing highlighted in it, Left highlighted its first entry as the first
 * Esc does there, and the next Esc closed the sub menu (two runs): Left in
 * a sub menu goes as Esc, see escapeMenu(). Not measured: Left after the
 * pointer came straight back onto Zoom, and in a sub menu opened by keys
 * after the pointer came onto Zoom. With the pointer moved on from Zoom to
 * another entry while the sub menu still shows, Left and Right open the
 * menu before and after (two runs of each, 0.2 s after the move).
 */
function getSideKeyStep(
  state: MenuBarState,
  menus: MenuEntry[],
  right: boolean,
): MenuBarState {
  if (!right && isKeyForSubMenu(state)) {
    return escapeMenu(state, menus);
  }
  const entries = entriesOf(menus, state.item);
  if (right && state.sub < 0 && hasSubMenu(entries[state.highlight])) {
    return enterSubMenu(state, menus);
  }
  return openMenu(menus, nextItem(menus, state.item, right ? 1 : -1), true);
}

/**
 * Returns what a key does in an open menu: the keys of every menu (see
 * getMenuKeyResult()), and those of the bar's menus around them.
 *
 * Measured in Windows 95 Paint: Down and Up go on at the other end, pass
 * over the separators and highlight grey entries; Up stops on Zoom without
 * opening its sub menu. Enter chooses the highlighted entry; on a grey one,
 * or with nothing highlighted, it closes everything. A mnemonic chooses its
 * entry at once, Zoom's opens its sub menu with the first entry
 * highlighted. Alt and F10 close everything at their press; Alt with the
 * mnemonic of an item opens that menu. Home, End, Tab, letters that are no
 * mnemonic and the shortcuts (Ctrl+Z) do nothing. The keys of a sub menu
 * that the pointer opened act in that sub menu, see isKeyForSubMenu().
 */
function getOpenKeyStep(
  state: MenuBarState,
  menus: MenuEntry[],
  key: MenuBarKey,
  isEnabled: (entry: MenuEntry) => boolean,
): MenuBarStep {
  switch (key.key) {
    case 'Escape':
      return { state: escapeMenu(state, menus) };
    case 'Alt':
    case 'F10':
      return { state: MENU_BAR_OFF };
    case 'ArrowLeft':
    case 'ArrowRight':
      return { state: getSideKeyStep(state, menus, key.key === 'ArrowRight') };
  }
  const item = key.altKey ? getMenuBarItem(menus, key) : -1;
  if (item >= 0) {
    return { state: openMenu(menus, item, true) };
  }
  return key.altKey ? { state } : getEntryKeyStep(state, menus, key, isEnabled);
}

/**
 * Returns whether a key acts in the sub menu that shows: while its entry
 * is highlighted, also with the pointer in the sub menu or outside of the
 * menus. Left and Right are not among them, see getSideKeyStep().
 *
 * Measured in Windows 95 Paint, with the pointer resting on View > Zoom
 * until its sub menu showed, nothing highlighted in it: the sub menu stays
 * and takes the key, Down highlights its first entry (Normal Size, grey),
 * Up its last (Show Thumbnail, grey), Zoom stays highlighted; Esc then
 * closes the sub menu, the second Esc the menu (two runs of each). The
 * letter of an entry of the sub menu chooses it (L: Large Size); Enter, a
 * letter of View's menu (V) and Home and End change nothing (two runs of
 * each), see isIdleEnter().
 *
 * With the pointer moved on from Zoom (back from the sub menu, Normal Size
 * still highlighted in it) to another entry of View's menu, the sub menu
 * still shows with Normal Size highlighted for a moment, but the keys act
 * in View's menu from that entry: Down from Status Bar highlights Zoom, the
 * sub menu closed and not opened again, Up highlights Color Box, Enter
 * chooses Status Bar (two runs of each, 0.2 s and 2 s after the move).
 * The same from View Bitmap: Down highlights Text Toolbar, Enter chooses
 * View Bitmap (two runs, 2 s after the move).
 */
function isKeyForSubMenu(state: MenuBarState): boolean {
  return state.sub >= 0 && state.sub === state.highlight;
}

/**
 * Returns whether a key is Enter in a sub menu in which nothing is
 * highlighted: it changes nothing, see isKeyForSubMenu(). Measured in
 * Windows 95 Paint: so in a sub menu that the pointer opened, after the
 * pointer left the sub menu for the picture, and in a sub menu opened by
 * keys after the pointer came onto its entry or left the sub menu (two
 * runs of each).
 */
const isIdleEnter = (state: MenuBarState, key: MenuBarKey): boolean =>
  key.key === 'Enter' && state.subHighlight < 0;

/**
 * Returns what a key does to the entries of the open menu, or of its sub
 * menu while the keys act there, see getMenuKeyResult().
 */
function getEntryKeyStep(
  state: MenuBarState,
  menus: MenuEntry[],
  key: MenuBarKey,
  isEnabled: (entry: MenuEntry) => boolean,
): MenuBarStep {
  const top = entriesOf(menus, state.item);
  const inSub = isKeyForSubMenu(state);
  if (inSub && isIdleEnter(state, key)) {
    return { state };
  }
  const entries = inSub
    ? ((top[state.sub] as MenuEntry).entries as Entries)
    : top;
  const result = getMenuKeyResult(
    entries,
    inSub ? state.subHighlight : state.highlight,
    key,
    isEnabled,
  );
  switch (result.type) {
    case 'highlight':
      return {
        state: inSub
          ? { ...state, subHighlight: result.index, subActive: true }
          : { ...state, ...NO_SUB, highlight: result.index },
      };
    case 'choose':
      return chooseByKey(state, menus, entries[result.index] as MenuEntry, {
        inSub,
        index: result.index,
      });
    case 'close':
      return { state: MENU_BAR_OFF };
    default:
      return { state };
  }
}

/**
 * Returns what choosing an entry with Enter or its mnemonic does: an entry
 * with a sub menu opens it, any other is chosen. Measured in Windows 95
 * Paint: Zoom's mnemonic and Enter on Zoom open its sub menu with the
 * first entry highlighted.
 */
function chooseByKey(
  state: MenuBarState,
  menus: MenuEntry[],
  entry: MenuEntry,
  { inSub, index }: { inSub: boolean; index: number },
): MenuBarStep {
  if (!inSub && entry.entries) {
    return { state: enterSubMenu({ ...state, highlight: index }, menus) };
  }
  return { state: MENU_BAR_OFF, choose: entry };
}

/**
 * Returns what a key does to the bar, at its press (down) or at its release
 * (up), see getOffKeyStep(), getActiveKeyStep() and getOpenKeyStep().
 *
 * Measured in Windows 95 Paint: Alt alone and F10 act at their release,
 * every other key at its press (Down, Esc, Enter, a letter, Alt while the
 * bar is active). The releases of keys change nothing else.
 */
export function getMenuBarKeyStep(
  state: MenuBarState,
  menus: MenuEntry[],
  key: MenuBarKey,
  type: 'down' | 'up',
  isEnabled: (entry: MenuEntry) => boolean,
): MenuBarStep {
  // A held Alt or F10 is one press: the repeats of its press change nothing,
  // so a held Alt that closed the bar does not make it active again at its
  // release. Measured in Windows 95 Paint: Alt held on the active bar and
  // released left the bar not active. Not measured: whether repeats of the
  // key arrive there at all. Every other key repeats as usual.
  if (key.repeat && (key.key === 'Alt' || key.key === 'F10')) {
    return { state };
  }
  if (state.item < 0) {
    return { state: getOffKeyStep(state, menus, key, type) };
  }
  if (type === 'up') {
    return { state };
  }
  // Measured in Windows 95 Paint: F1 with the File menu open closed the
  // menu and opened Help Topics, without help on the highlighted entry.
  // Measured in Windows 95 Paint as well: F1 on the active bar without a
  // menu opened Help Topics and ended the bar (2 of 2).
  if (isHelpKey(key)) {
    return { state: MENU_BAR_OFF, choose: getHelpTopicsEntry(menus) };
  }
  return state.open
    ? getOpenKeyStep(state, menus, key, isEnabled)
    : { state: getActiveKeyStep(state, menus, key) };
}

/**
 * Returns the entry Help > Help Topics of the menus, which F1 chooses.
 */
function getHelpTopicsEntry(menus: MenuEntry[]): MenuEntry | undefined {
  return menus
    .flatMap((menu) => menu.entries ?? [])
    .find(
      (entry): entry is MenuEntry =>
        'caption' in entry && entry.caption === 'Help Topics',
    );
}

/**
 * Returns the text of the status bar for the bar's state, or undefined for
 * the usual text ("For Help, click Help Topics on the Help Menu.").
 *
 * Measured in Windows 95 Paint: the highlighted entry's text, a grey one's
 * as well; an empty status bar while the bar is active without a menu,
 * while a menu is open with nothing highlighted, on a separator, on an
 * entry with a sub menu (Zoom) and with the pointer outside of the menus.
 * After the bar is closed, by a click, a choice or the last Esc, the usual
 * text, also where a tool's text showed before. An item under the pointer
 * while the bar is not active does not change the text.
 */
export function getMenuBarHelpText(
  state: MenuBarState,
  menus: MenuEntry[],
): string | undefined {
  if (state.item < 0) {
    return undefined;
  }
  const entries = entriesOf(menus, state.item);
  const parent = entries[state.sub] as MenuEntry | undefined;
  // Measured in Windows 95 Paint: while the sub menu of Zoom still shows
  // with Normal Size highlighted after the pointer moved on to Status Bar
  // or Text Toolbar, the status bar tells of that entry (two runs each).
  const entry =
    isKeyForSubMenu(state) && state.subHighlight >= 0 && parent?.entries
      ? parent.entries[state.subHighlight]
      : entries[state.highlight];
  return state.open && entry && !('separator' in entry) ? entry.helpText : '';
}

/**
 * Returns whether the status bar takes a text while the bar is in the given
 * state: from the bar and its menus always, from other parts of the
 * application (the tools) only while the bar is not active.
 *
 * Measured in Windows 95 Paint, with View's menu open and the pointer gone
 * out of it to the left over the tool box (Magnifier, Fill With Color) and
 * from there over the picture: the status bar stays empty, no tool's text
 * (two runs of each); the first Esc leaves it empty, the second gives the
 * usual text. With the bar active by Alt, no menu open, the pointer moved
 * onto the Line tool or a colour well: the status bar empty (two runs of
 * each). With the pointer moved onto a tool while the bar was active, the
 * Esc that ends the bar gives the tool's tip and text at once (two runs of
 * each). With the pointer resting on the Line tool since before the bar
 * became active, the Esc or the second Alt that ends it gives Paint's idle
 * text and no tip; a move by 1 or 2 pixels then gives the tool's tip and
 * text together, 0.9 to 1.1 s after the move, and so does a move off over
 * the tool box's margin and back onto the tool, counted from the last move
 * (two runs of each; once 2.1 s; read with pictures that slow the guest
 * down, see TOOL_TIP_DELAY; after the end of the bar the delay was not
 * timed otherwise). With the pointer on a tool, Enter or a grey entry's
 * letter on a separator of Edit's menu, which close all and choose
 * nothing, give the tool's tip and text at once (two runs of each).
 * Here the bar gives the idle text as it ends, before it tells that it
 * has ended, so that a tool's text that comes with its tip then shows over
 * it, see ToolButtonHint.menuBarTookField(). Known difference: on Edit's
 * separators the pointer lies on the menu, not on the tool below it, so
 * here Enter there gives the idle text and neither the tip nor the text
 * until the pointer moves. Not measured: the thumbnail under the pointer.
 */
export function takesHelpText(
  state: MenuBarState,
  fromMenuBar: boolean,
): boolean {
  return fromMenuBar || !isMenuBarActive(state);
}

/**
 * Returns what the bar does when the browser's window loses the focus or
 * the page is hidden: everything closes, and a key held since then counts
 * no longer, so Alt pressed before and released after does not make the
 * bar active.
 *
 * Measured in Windows 95 Paint: a click on the task bar made another window
 * active, and it closed a menu opened by the mouse, one opened by Alt+V and
 * the bar made active by Alt alike; the status bar said "For Help, click
 * Help Topics on the Help Menu.". The application's own: a browser tells of
 * a window that loses the focus, not of the window that gains it.
 */
export function blurMenuBar(state: MenuBarState): MenuBarState {
  return state.item >= 0 || state.armed ? MENU_BAR_OFF : state;
}

/**
 * Returns whether the bar is active: an item is marked or its menu is open.
 */
export function isMenuBarActive({ item }: MenuBarState): boolean {
  return item >= 0;
}
