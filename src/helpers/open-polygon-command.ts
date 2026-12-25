import type { DrawingContext } from '../models/drawing-context';
import { getCurrentContext } from './current-context';

/**
 * What Undo or Repeat does with a polygon that is still open, see
 * getOpenPolygonCommand():
 * - `nothing`: the command does nothing at all, also not to the polygon;
 * - `leave-on-screen`: the polygon is left alone: its sides stay shown, and
 *   the command works on the steps before it;
 * - `close-first`: the polygon is closed as a step of its own first, and
 *   the command works on that step.
 */
export type OpenPolygonCommand = 'nothing' | 'leave-on-screen' | 'close-first';

/**
 * Returns what Undo or Repeat does with an open polygon.
 *
 * Measured in Windows 95 Paint (every scene twice, the same both times):
 * the command does nothing while its entry in the Edit menu is grey, also
 * nothing to the open polygon. Otherwise the place of the pointer at the
 * moment of the command decides, wherever it was before: over a pixel of
 * the picture that shows, the polygon is left alone; anywhere else (the
 * tool box, the colour box, the title bar, the scroll bar, the sunken edge
 * of the picture's area, the grey around a smaller picture), the polygon is
 * closed first, as a double click closes it.
 *
 * @param isEnabled Whether the command's entry in the Edit menu is enabled.
 * @param isPointerOverPicture Whether the pointer is over the picture, see
 * isPointerOverPicture().
 */
export function getOpenPolygonCommand(
  isEnabled: boolean,
  isPointerOverPicture: boolean,
): OpenPolygonCommand {
  if (!isEnabled) {
    return 'nothing';
  }
  return isPointerOverPicture ? 'leave-on-screen' : 'close-first';
}

/**
 * Returns whether the pointer counts as over the picture for Undo and
 * Repeat, see PointerPlace.
 */
export function isPointerOverPicture(drawingContext: DrawingContext): boolean {
  return (
    getCurrentContext(drawingContext).element?.isPointerOverPicture ?? false
  );
}

/**
 * Tells whether the pointer counts as over the picture for Undo and Repeat:
 * over the picture where it shows, its canvas, not what lies next to it or
 * in front of it, such as its margin, its handles, the scroll bars, a menu
 * or a dialog. While the menu bar is active, the place the pointer had
 * when the bar became active counts; afterwards, where the pointer is.
 *
 * Measured in Windows 95 Paint (every scene twice, the same both times):
 * without a menu, the place of the pointer on the screen at the key
 * counts, wherever it was before. Over the picture count: a point inside
 * it, its first row and column, its last row and column at 100 %, its last
 * column at 400 %, and a point inside it in a scrolled view. Every other
 * part of the window does not: the sunken edge, the grey around a smaller
 * picture, its handles, the scroll bars and the square between them, the
 * tool box, docked or floating, the colour box, the status bar, the title
 * bar, the menu bar and the thumbnail, nor do pixels of the picture that
 * are scrolled out of view. Through the Edit menu, what counts is where
 * the pointer was at its last movement before the menu bar became active,
 * by Alt alone, F10, Alt and a letter or a click on a menu's title;
 * movements while the bar is active or a menu is open do not count, and
 * choosing the entry by its key or by a click makes no difference. That
 * rule fits all the ways that were read (35 kinds of scenes); it is a fit,
 * not proven.
 *
 * When menu mode ends without a choice, by Esc or Alt, the place where the
 * pointer is at that moment counts, as if it had just moved there, also if
 * it does not move afterwards (24 scenes). With a choice made from the
 * menu, the place before the menu counts. Menu mode ended by a click
 * outside the menu counts the same way (2 of 2 each): a click on the
 * picture also reaches the tool, a corner of the polygon, and the pointer
 * counts as over the picture; a click on the grey area or on the empty part
 * of the menu bar only ends menu mode, and the pointer counts as off.
 * Not measurable: a page that has not seen a pointer yet, or only a touch,
 * which leaves the picture when the finger is lifted: the pointer counts
 * as off the picture then.
 */
export class PointerPlace {
  private isOver = false;
  private isOverBeforeMenu = false;
  private isMenuBarActive = false;

  get isOverPicture(): boolean {
    return this.isMenuBarActive ? this.isOverBeforeMenu : this.isOver;
  }

  /**
   * The pointer has entered the picture (true) or left it (false).
   */
  move(isOverPicture: boolean): void {
    this.isOver = isOverPicture;
  }

  /**
   * The menu bar has become active (true) or is no longer active (false),
   * see paint-menu-bar.
   */
  setMenuBarActive(isActive: boolean): void {
    if (isActive && !this.isMenuBarActive) {
      this.isOverBeforeMenu = this.isOver;
    }
    this.isMenuBarActive = isActive;
  }
}
