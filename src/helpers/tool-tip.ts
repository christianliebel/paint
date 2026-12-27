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
   * Tells whether the keys, a scroll that moves the buttons and a resize of
   * the page are heard now: while a tip waits to show or shows. A key
   * removes a shown tip, a scroll or a resize removes a tip that shows or
   * waits. They do nothing at other times.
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
 *   full delay applies again (after 1.5 seconds outside, and also after
 *   0.14 or 0.34 seconds outside).
 * - A key (Shift, Ctrl, x) removes a shown tip, and it stays away while the
 *   pointer rests. A move within the same button, onto another one or off
 *   the buttons and back brings a tip again after the full delay, placed by
 *   the new pointer. A key pressed before the tip shows neither stops nor
 *   restarts the delay: the tip comes at its time.
 * - A press of the mouse button on the tool removes a shown tip; after the
 *   release, no tip comes again while the pointer rests on the button or
 *   moves within it. A move onto another button brings that button's tip at
 *   once.
 *
 * Not measured:
 * - Whether the tip goes after some time longer than 32 seconds: it stays.
 * - A press before the tip shows: it stops the tip that waits, and the next
 *   button waits the full delay.
 * - After a click, a move off the buttons and then onto another button:
 *   its tip comes after the full delay.
 * - A tip shown, a press on its button, the button held onto another tool
 *   button and released there, then a move: that button's tip shows at
 *   once (moves while a button is held do not count).
 * - A scroll of the page or of a part of it that holds the tool box, which
 *   moves the buttons under the tip, and a resize of the page: they remove
 *   the tip like a move off the buttons (see reset()). Other scrolls do
 *   nothing.
 *
 * Measured in Windows 95 Paint, not built: a short time off the buttons
 * before the tip shows did not restart the delay (0.3 seconds on the
 * button, about 0.14 seconds off it: the tip came when it would have come
 * without the time off, 2 of 2). Here the full delay applies again: after
 * 0.6 seconds on the button the readings of the two rounds differ (once
 * the full delay, once at once), and how long the time off may be is not
 * known.
 */
export class ToolTipTimer<T> {
  private button?: T;
  private shown = false;
  /** Set after a press on the button: a move within it brings no tip. */
  private blocked = false;
  /** Set after a press that removed a shown tip: see press(). */
  private showsAtOnce = false;
  private timer?: ReturnType<typeof setTimeout>;
  /** Set while a tip waits to show or shows. */
  private hearing = false;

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

    const atOnce = this.shown || this.showsAtOnce;
    this.button = button;
    this.blocked = false;
    this.showsAtOnce = false;
    this.stopTimer();
    this.hear(true);
    if (atOnce) {
      this.show(button, hotSpot);
      return;
    }

    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.show(button, hotSpot);
    }, TOOL_TIP_DELAY);
  }

  /**
   * A key was pressed: a shown tip goes, a tip that waits to show comes at
   * its time.
   */
  key(): void {
    if (this.shown) {
      this.shown = false;
      this.view.hide();
      this.hear(false);
    }
  }

  /**
   * A button of the pointer was pressed on the tool box: the tip goes and
   * does not come back on the same button. If it showed, the tip of the
   * next button the pointer moves to without leaving the buttons shows at
   * once.
   */
  press(): void {
    const button = this.button;
    const shown = this.shown;
    this.reset();
    this.button = button;
    this.blocked = true;
    this.showsAtOnce = shown;
  }

  /**
   * Hides the tip and forgets the button, as when the pointer has left the
   * buttons.
   */
  reset(): void {
    this.stopTimer();
    this.button = undefined;
    this.blocked = false;
    this.showsAtOnce = false;
    if (this.shown) {
      this.shown = false;
      this.view.hide();
    }
    this.hear(false);
  }

  private show(button: T, hotSpot: Point): void {
    this.shown = true;
    this.view.show(button, hotSpot);
  }

  private hear(hear: boolean): void {
    if (hear !== this.hearing) {
      this.hearing = hear;
      this.view.hearPage(hear);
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
