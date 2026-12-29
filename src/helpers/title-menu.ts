import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import { type FrameHandle, getHandleCursor } from './selection-frame';
import { type PageRoom, stopAtPageEdge } from './page-edge';

/**
 * What an entry of the menu of a window's title bar does.
 */
export type TitleCommand = 'move' | 'size' | 'close';

/**
 * An entry of the menu of a window's title bar.
 */
export interface TitleMenuEntry {
  command: TitleCommand;
  caption: string;
  mnemonic: string;
  shortcut?: string;
  /**
   * Whether the entry is the one a double click would choose, shown in bold.
   */
  isDefault?: true;
}

const MOVE: TitleMenuEntry = {
  command: 'move',
  caption: 'Move',
  mnemonic: 'M',
};
const SIZE: TitleMenuEntry = {
  command: 'size',
  caption: 'Size',
  mnemonic: 'S',
};
const CLOSE: TitleMenuEntry = {
  command: 'close',
  caption: 'Close',
  mnemonic: 'C',
  shortcut: 'Alt+F4',
  isDefault: true,
};

/**
 * Returns the entries of the menu of a window's title bar: with Size for a
 * tool window with a frame of its own, without it for the others, and
 * without Close for a window whose close button is grey.
 *
 * Measured in Windows 95 Paint: the floating Tools and Colors windows and
 * the thumbnail have "Move", "Size" and "Close Alt+F4", with M, S and C
 * underlined and Close in bold, none of them grey (116 by 57 pixels, the
 * same pixel for pixel in all three). Image > Attributes, Stretch and Skew,
 * Flip and Rotate, Custom Zoom, Edit Colors, About Paint, the message box
 * and the Fonts window have "Move" and "Close Alt+F4", M and C underlined,
 * Close in bold (116 by 40 pixels, the same pixel for pixel in all eight).
 * The range message of Stretch and Skew, whose close button is grey, has
 * "Move" only. Not measured: a tool window that cannot be closed (there is
 * none).
 */
export function getTitleMenuEntries(
  hasSize: boolean,
  canClose: boolean,
): TitleMenuEntry[] {
  return [MOVE, ...(hasSize ? [SIZE] : []), ...(canClose ? [CLOSE] : [])];
}

/**
 * Returns where the menu of a title bar opens for the keys: below the title
 * bar's left end, at its first column and the row after its last one.
 *
 * Measured in Windows 95 Paint: Alt+Space opened it at (270, 248) for the
 * message box whose title bar takes the columns 270 to 529 and the rows 230
 * to 247, and at (250, 218) for Image > Attributes; seven dialogs alike.
 */
export function getKeyMenuPlace({ x, y, height }: Box): Point {
  return { x, y: y + height };
}

/**
 * Returns whether a key press opens the menu of the title bar: Alt+Space.
 * The key counts by its place on the keyboard, as Alt changes what the
 * space bar types on some systems.
 *
 * Measured in Windows 95 Paint: Alt+Space opens it in a dialog and in a
 * message box. Not measured: Alt+Shift+Space, which opens it here as well,
 * and Ctrl+Alt+Space and Alt with the Command or Windows key, which do not
 * open it here, as they are other shortcuts on some systems.
 */
export function isTitleMenuKey({
  code,
  altKey,
  ctrlKey,
  metaKey,
}: Pick<KeyboardEvent, 'code' | 'altKey' | 'ctrlKey' | 'metaKey'>): boolean {
  return code === 'Space' && altKey && !ctrlKey && !metaKey;
}

/**
 * How the menu of a title bar was opened: by the right mouse button on the
 * title or by the keys.
 */
export type TitleMenuOpener = 'pointer' | 'key';

/**
 * Returns whether the menu of a title bar leaves the window in the menu's
 * waiting state when it closes, in which the next key belongs to the menu
 * still, see getWaitingKeyStep().
 *
 * Measured in Windows 95 Paint: after the menu that Alt+Space opened was
 * closed with Esc, the next Esc did not close the dialog, the one after did
 * (Attributes, Stretch and Skew, Custom Zoom, Edit Colors, About Paint).
 * The message boxes wait the same way: the question to save was cancelled
 * by the third Esc, and the range message of Stretch and Skew closed with
 * the third. After the menu that the right button opened was closed with Esc, the next
 * Esc closed the dialog (Attributes). Not measured: the menu closed by Alt
 * or F10, which leave nothing waiting here.
 */
export function leavesMenuWaiting(
  opener: TitleMenuOpener,
  key: string,
): boolean {
  return opener === 'key' && key === 'Escape';
}

/**
 * The keys that open the waiting menu again, and those that leave it
 * waiting, see getWaitingKeyStep().
 */
const REOPENING_KEYS = new Set(['Enter', 'ArrowDown', 'ArrowUp']);
const WAITING_KEYS = new Set(['Shift', 'Control', 'F2', 'ArrowRight']);

/**
 * What a key does while the menu of a title bar waits: it opens the menu
 * again, with Move highlighted, it ends the waiting, or it leaves the menu
 * waiting. Either way the key does nothing else.
 *
 * Measured in Windows 95 Paint, in Image > Attributes: Enter, Down and Up
 * opened the menu again with Move highlighted; Esc ended the waiting
 * without closing the dialog; Tab moved no focus, and the next Esc closed
 * the dialog. Shift or Ctrl pressed and released alone left the menu
 * waiting: the next Esc did not close the dialog, the one after did.
 * Shift+Tab ended it and moved no focus, as Tab does. The letter M (the
 * mnemonic of Move in the menu, and of an option button in the dialog)
 * ended it and did nothing else: no menu, no Move, the option button not
 * chosen. F2 and Right were passed over: nothing showed (Width's
 * selection stayed), and the second Esc closed the dialog; the letter X
 * ended the waiting, not typed. Not measured: every other key (Left among
 * them), which ends the waiting like Tab here. The mouse, see
 * WindowTitleMenu.endWaiting().
 */
export function getWaitingKeyStep(key: string): 'reopen' | 'end' | 'wait' {
  if (REOPENING_KEYS.has(key)) {
    return 'reopen';
  }
  return WAITING_KEYS.has(key) ? 'wait' : 'end';
}

/**
 * How far an arrow key moves a window, or the side of a window that is
 * sized, in pixels.
 *
 * Measured in Windows 95 Paint: 9 pixels, for the Tools window (its title
 * from the columns 300..356 to 309..365, 318..374, then 9 rows down), the
 * message box (from column 270 to 279) and the thumbnail (Move: 9 columns
 * and 9 rows; Size: the right side from column 112 to 121).
 */
export const KEY_STEP = 9;

const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/**
 * How a mode of the menu's entries Move and Size ends: the window keeps
 * what was done, or it goes back to how it was before.
 */
export type TitleModeEnd = 'keep' | 'restore';

/**
 * Something done while the window is moved or sized from its menu: a key
 * pressed, the pointer moved to a place of the page, or a mouse button
 * pressed.
 */
export type TitleModeInput =
  | { type: 'key'; key: string }
  | { type: 'move'; point: Point }
  | { type: 'press' };

/**
 * Where a window is while it is moved from its menu: how far it has moved,
 * whether it follows the mouse already, and where the pointer was last.
 */
export interface MoveState {
  /**
   * The point of the window that is taken to hold it, see startMove(), as
   * it lies now on the page.
   */
  hold: Point;
  following: boolean;
  pointer?: Point;
}

/**
 * Begins moving a window from its menu, held at the given point: the middle
 * of its title bar.
 */
export function startMove(hold: Point): MoveState {
  return { hold, following: false };
}

/**
 * What follows from an input while a window is moved from its menu: where
 * it is held now, and whether the move ends.
 */
export interface MoveStep {
  state: MoveState;
  end?: TitleModeEnd;
}

/**
 * Returns what an input does while a window is moved from its menu. The
 * window lies as far from where it lay as the point that holds it has moved.
 *
 * Measured in Windows 95 Paint, on the Tools window and on the message box:
 * the pointer jumps to the middle of the title bar and becomes the
 * four-headed arrow. Each arrow key moves the window itself by 9 pixels, at
 * once, without an outline. A move of the mouse before any arrow key moves
 * the pointer only; after an arrow key the pointer is the arrow again, back
 * at the middle of the title bar, and the window follows the mouse at once
 * (by the 20 pixels the mouse moved). Enter keeps the new place (two Rights:
 * 18 pixels), Esc puts the window back where it was and the pointer back
 * where it was before the menu. A click ends it too (before any arrow key,
 * with the window where it was). A click after the window was moved keeps
 * the new place, and a move of the mouse after it moves nothing; x and Tab
 * do nothing, and the move goes on after them (2 of 2 each, on Image >
 * Attributes). Not measured: the keys other than those, which do nothing
 * here.
 *
 * The application's own rules: a page cannot move the pointer, so the
 * window follows the mouse by as much as the mouse moves after the arrow
 * key, from wherever the pointer is. The point that holds the window, the
 * middle of the title bar where Windows 95 puts the pointer, stops at the
 * page's edge as the pointer does there (see stopAtPageEdge()), so that the
 * window can be reached again.
 */
export function getMoveStep(
  state: MoveState,
  input: TitleModeInput,
  page: PageRoom,
): MoveStep {
  if (input.type === 'press') {
    return { state, end: 'keep' };
  }
  if (input.type === 'move') {
    const { point } = input;
    const last = state.pointer;
    if (!state.following || !last) {
      return { state: { ...state, pointer: point } };
    }
    const hold = stopAtPageEdge(
      {
        x: state.hold.x + point.x - last.x,
        y: state.hold.y + point.y - last.y,
      },
      page,
    );
    return { state: { ...state, hold, pointer: point } };
  }

  const { key } = input;
  if (key === 'Enter' || key === 'Escape') {
    return { state, end: key === 'Enter' ? 'keep' : 'restore' };
  }
  const arrow = ARROWS[key];
  if (!arrow) {
    return { state };
  }
  const hold = stopAtPageEdge(
    {
      x: state.hold.x + arrow.x * KEY_STEP,
      y: state.hold.y + arrow.y * KEY_STEP,
    },
    page,
  );
  return { state: { ...state, hold, following: true } };
}

/**
 * Where a window is while it is sized from its menu: the sides that are
 * sized, how far they have moved, whether the mouse has moved, and where
 * the pointer was last.
 */
export interface SizeState {
  handle: FrameHandle;
  by: Point;
  mouseMoved: boolean;
  pointer?: Point;
}

/**
 * Begins sizing a window from its menu: no side is chosen yet.
 */
export function startSize(): SizeState {
  return {
    handle: { horizontal: 'middle', vertical: 'middle' },
    by: { x: 0, y: 0 },
    mouseMoved: false,
  };
}

/**
 * What follows from an input while a window is sized from its menu.
 */
export interface SizeStep {
  state: SizeState;
  end?: TitleModeEnd;
}

/**
 * Returns what an input does while a window is sized from its menu: the
 * side of the window that is chosen (see FrameHandle) and how far it has
 * moved, for resizeThumbnailWindow(). A window that cannot be resized keeps
 * its size, but the pointer shows the side all the same.
 *
 * Measured in Windows 95 Paint, on the thumbnail: after S nothing changes;
 * the first Right only chooses the right side, the second one moves it by 9
 * pixels; Down then chooses the bottom side as well, without moving it. Once
 * a side is chosen, the mouse moves it (a move by (20, 0) made the window 20
 * pixels wider; a move by (0, 15) then left its height). A move of the mouse
 * before any arrow key moves nothing and turns the pointer into the
 * four-headed arrow. Esc puts the window back to its size. On the floating
 * Tools and Colors windows, which have one size only, the pointer shows the
 * chosen sides the same way and Esc, Enter and a click end it. Measured on
 * the thumbnail as well: Left and Up as the first keys choose the left and
 * the top side; once a side is chosen, both keys of its axis move it by 9
 * pixels (the bottom down and back up, the right side out and back in);
 * Enter and a click keep the new size.
 *
 * Not built: on the Tools window, the mouse moved over the window's right
 * edge before any arrow key showed the left-right double arrow there. In
 * Windows 95 the pointer begins at the window's middle; a page cannot put it
 * there, so the mouse chooses no side here.
 */
export function getSizeStep(state: SizeState, input: TitleModeInput): SizeStep {
  if (input.type === 'press') {
    return { state, end: 'keep' };
  }
  if (input.type === 'move') {
    return { state: followMouse(state, input.point) };
  }

  const { key } = input;
  if (key === 'Enter' || key === 'Escape') {
    return { state, end: key === 'Enter' ? 'keep' : 'restore' };
  }
  const arrow = ARROWS[key];
  if (!arrow) {
    return { state };
  }
  return { state: sizeByKey(state, arrow) };
}

/**
 * Moves the chosen sides by as much as the mouse has moved.
 */
function followMouse(state: SizeState, point: Point): SizeState {
  const last = state.pointer;
  const { horizontal, vertical } = state.handle;
  const dx = last && horizontal !== 'middle' ? point.x - last.x : 0;
  const dy = last && vertical !== 'middle' ? point.y - last.y : 0;
  return {
    ...state,
    by: { x: state.by.x + dx, y: state.by.y + dy },
    mouseMoved: true,
    pointer: point,
  };
}

/**
 * Chooses a side with an arrow key, or moves the chosen one by KEY_STEP.
 */
function sizeByKey(state: SizeState, arrow: Point): SizeState {
  const { handle, by } = state;
  if (arrow.x) {
    return handle.horizontal === 'middle'
      ? {
          ...state,
          handle: { ...handle, horizontal: arrow.x < 0 ? 'left' : 'right' },
        }
      : { ...state, by: { ...by, x: by.x + arrow.x * KEY_STEP } };
  }
  return handle.vertical === 'middle'
    ? {
        ...state,
        handle: { ...handle, vertical: arrow.y < 0 ? 'top' : 'bottom' },
      }
    : { ...state, by: { ...by, y: by.y + arrow.y * KEY_STEP } };
}

/**
 * Returns the pointer while a window is moved from its menu: the
 * four-headed arrow until an arrow key moved it, then the arrow.
 *
 * Measured in Windows 95 Paint, see getMoveStep().
 */
export function getMoveCursor({ following }: MoveState): string {
  return following ? 'default' : 'move';
}

/**
 * Returns the pointer while a window is sized from its menu: the arrow, the
 * four-headed arrow once the mouse has moved, and the double arrow of the
 * chosen sides once a side is chosen.
 *
 * Measured in Windows 95 Paint, see getSizeStep(): the left-right double
 * arrow after Right, the diagonal one after Right and Down.
 */
export function getSizeCursor({ handle, mouseMoved }: SizeState): string {
  if (handle.horizontal !== 'middle' || handle.vertical !== 'middle') {
    return getHandleCursor(handle);
  }
  return mouseMoved ? 'move' : 'default';
}
