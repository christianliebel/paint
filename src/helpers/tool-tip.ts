import type { Point } from '../models/point';

/**
 * How long the pointer rests on a tool button before its tool tip shows, in
 * milliseconds.
 *
 * Measured in Windows 95 Paint: the tip showed between 1.05 and 1.21 seconds
 * after the pointer's last move, about 1.1 seconds.
 */
export const TOOL_TIP_DELAY = 1100;

/**
 * How far below the pointer's hot spot the tool tip's frame begins, in
 * pixels.
 *
 * Measured in Windows 95 Paint: the frame's upper left pixel lies in the hot
 * spot's column, 23 rows below it, at the docked and at the floating tool
 * box.
 */
export const TOOL_TIP_OFFSET = 23;

/**
 * How far above the pointer's hot spot the tool tip's frame begins where it
 * does not fit below it, in pixels, see getToolTipPlace().
 *
 * Measured in Windows 95 Paint: at the screen's lower edge the frame's top
 * row lies 28 rows above the hot spot, with the tip moved left at the
 * right edge or not, read for tips of 17 rows.
 *
 * Not measured: tips of another height, as a zoomed page gives them: the
 * application keeps the same 28 rows.
 */
export const TOOL_TIP_OFFSET_ABOVE = 28;

/**
 * What the tool tips do: show, hide and hear the page.
 */
export interface ToolTipView<T> {
  /** Shows the tip of the given button for the pointer's hot spot. */
  show(button: T, hotSpot: Point): void;
  /** Hides the tip. */
  hide(): void;
  /**
   * Tells whether a key, a scroll that moves the buttons or a resize of the
   * page may remove a tip now: while a tip waits to show or shows. They do
   * nothing at other times.
   */
  hearPage(hear: boolean): void;
}

/**
 * Returns whether the given kind of pointer brings tool tips when it rests
 * on a button.
 *
 * The application's own: a pen that hovers over a button counts like the
 * mouse, a finger brings no tip. Windows 95 knows neither.
 */
export function bringsToolTips(pointerType: string): boolean {
  return pointerType !== 'touch';
}

/**
 * When the tool tips of the tool box show and go, for the buttons of type T.
 *
 * Measured in Windows 95 Paint:
 * - A tip shows when the pointer has rested on a button for TOOL_TIP_DELAY,
 *   placed by the pointer's hot spot, and stays while the pointer rests
 *   (still after 32 seconds).
 * - A move within the button keeps the tip where it is.
 * - A move to another button while a tip shows brings that button's tip at
 *   once, placed by the new pointer.
 * - A move off the buttons removes the tip at once; back on a button, the
 *   full delay applies again (after 1.5 seconds outside).
 * - A key (Shift) or a press of the mouse button removes the tip; after the
 *   release, no tip comes again while the pointer rests on the button.
 *
 * Not measured:
 * - Whether the tip goes after some time longer than 32 seconds: it stays.
 * - Keys other than Shift, and keys before the tip shows: every key press
 *   counts alike and also stops a tip that waits to show.
 * - What brings a tip back after a key or a press: a move onto another
 *   button, or off the buttons and back; a move within the same button does
 *   not.
 * - A short time off the buttons: the full delay applies again however
 *   short it is.
 * - The right button, the wheel and a context menu: every press counts like
 *   that of the left button, the wheel itself does nothing.
 * - A scroll of the page or of a part of it that holds the tool box, which
 *   moves the buttons under the tip, and a resize of the page: they remove
 *   the tip like a move off the buttons (see reset()). Other scrolls do
 *   nothing.
 */
export class ToolTipTimer<T> {
  private button?: T;
  private shown = false;
  private blocked = false;
  /** Set while a tip waits to show or shows. */
  private timer?: ReturnType<typeof setTimeout>;

  constructor(private readonly view: ToolTipView<T>) {}

  /**
   * The pointer has moved to the given point, over the given button or, if
   * none is given, off the buttons.
   */
  move(button: T | undefined, hotSpot: Point): void {
    if (button === undefined) {
      this.reset();
      return;
    }

    if (button === this.button && (this.shown || this.blocked)) {
      return;
    }

    this.button = button;
    this.blocked = false;
    if (this.shown) {
      this.view.show(button, hotSpot);
      return;
    }

    this.stopTimer();
    this.timer = setTimeout(() => {
      this.shown = true;
      this.view.show(button, hotSpot);
    }, TOOL_TIP_DELAY);
    this.view.hearPage(true);
  }

  /**
   * A button of the pointer was pressed or a key was pressed: the tip goes
   * and does not come back on the same button.
   */
  press(): void {
    const button = this.button;
    this.reset();
    this.button = button;
    this.blocked = true;
  }

  /**
   * Hides the tip and forgets the button, as when the pointer has left the
   * buttons.
   */
  reset(): void {
    const waited = this.timer !== undefined;
    this.stopTimer();
    this.button = undefined;
    if (this.shown) {
      this.shown = false;
      this.view.hide();
    }
    if (waited) {
      this.view.hearPage(false);
    }
  }

  private stopTimer(): void {
    if (this.timer !== undefined) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }
}

/**
 * Returns where a tool tip of the given size lies for the given hot spot of
 * the pointer: its frame's upper left pixel in the hot spot's column,
 * TOOL_TIP_OFFSET rows below it, kept within the given bounds (the
 * component's box, as far as it is seen), which stand for the screen.
 *
 * Measured in Windows 95 Paint: at the screen's right edge the tip is moved
 * left so that it ends there; where it would pass the screen's lower edge
 * below the pointer, its frame begins TOOL_TIP_OFFSET_ABOVE rows above the
 * hot spot instead. The two are independent: at the lower right corner the
 * tip is moved left and put above. At the left and the top edge nothing
 * changes. All was read for tips of 17 rows.
 *
 * Not measured: bounds smaller than the tip, where it begins at their left
 * or top edge. The place lies on whole pixels.
 */
export function getToolTipPlace(
  hotSpot: Point,
  size: { width: number; height: number },
  bounds: { left: number; top: number; right: number; bottom: number },
): Point {
  // The tip is drawn on whole pixels, so its size counts as such.
  const width = Math.round(size.width);
  const height = Math.round(size.height);
  const x = Math.min(hotSpot.x, bounds.right - width);
  let y = hotSpot.y + TOOL_TIP_OFFSET;
  if (y + height > bounds.bottom) {
    y = hotSpot.y - TOOL_TIP_OFFSET_ABOVE;
  }
  return {
    x: Math.floor(Math.max(x, bounds.left)),
    y: Math.floor(Math.max(y, bounds.top)),
  };
}
