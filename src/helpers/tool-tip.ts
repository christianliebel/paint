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
 * - A tip shows when the pointer has been on a button for TOOL_TIP_DELAY,
 *   placed by the pointer's hot spot, and stays while the pointer rests
 *   (still after 32 seconds).
 * - A move within the button keeps the tip where it is.
 * - A move to another button while a tip shows brings that button's tip at
 *   once, placed by the new pointer.
 * - The wait that begins when the pointer comes onto a button runs on while
 *   the pointer is off the buttons. Back on the same button before it ends,
 *   the tip shows when it ends, counted from the first arrival; if it ended
 *   while the pointer was off, no tip showed and a full wait begins at the
 *   return. Another button always begins a full wait. (Off was read on the
 *   picture.)
 * - A move off the buttons onto the picture, the colour box or the tool
 *   box's empty part removes a shown tip at once; back on a button, the full
 *   delay applies again (after 0.14, 0.34, 1.5 and 3 seconds outside). Onto
 *   the options box below the buttons, the tip goes as well, but back on a
 *   button its tip shows at once (after 2 and 3.1 seconds there).
 * - A key (Shift, Ctrl, x) removes a shown tip, and it stays away while the
 *   pointer rests. A move within the same button, onto another one or off
 *   the buttons and back brings a tip again after the full delay, placed by
 *   the new pointer. A key pressed before the tip shows neither stops nor
 *   restarts the delay: the tip comes at its time.
 * - A press of the mouse button on a tool button, before or after its tip
 *   showed, removes the tip or stops its wait; after the release, no tip
 *   comes while the pointer rests on the button or moves within it. A move
 *   from there onto another button brings that button's tip at once; a move
 *   off the buttons onto the picture and then onto another button, the full
 *   delay. Held onto another button and released there, the button counts
 *   as the pressed one: no tip comes, also after a move within it.
 *
 * Not measured:
 * - Whether the tip goes after some time longer than 32 seconds: it stays.
 * - Whether a move within the button begins the wait again: it does not,
 *   as a return onto the button does not.
 * - The options box, the colour box and the tool box's empty part before
 *   a tip showed: they count like the picture. After a press, the options
 *   box keeps the tips at once as well.
 * - After a press and a drag held onto another button, a move onto a
 *   third one: its tip shows at once. A drag held off the buttons does not
 *   count.
 * - A press on the tool box beside the buttons counts like one on a button.
 * - A scroll of the page or of a part of it that holds the tool box, which
 *   moves the buttons under the tip, and a resize of the page: they remove
 *   the tip and forget its wait (see reset()). Other scrolls do nothing.
 */
export class ToolTipTimer<T> {
  /** The button under the pointer, if any. */
  private button?: T;
  private hotSpot?: Point;
  private shown = false;
  /** Set after a press on the button: a move within it brings no tip. */
  private blocked = false;
  /** Set while the tip of the next button shows at once. */
  private showsAtOnce = false;
  /** The button whose wait runs, see wait(). */
  private waitsFor?: T;
  private timer?: ReturnType<typeof setTimeout>;
  /** Set while a tip waits to show or shows. */
  private hearing = false;

  constructor(private readonly view: ToolTipView<T>) {}

  /**
   * The pointer has moved to the given point, over the given button or, if
   * none is given, off the buttons onto a part that ends the tips at once,
   * see leave().
   */
  move(button: T | undefined, hotSpot: Point): void {
    if (button === undefined) {
      this.leave(false);
      return;
    }

    const arrives = button !== this.button;
    this.button = button;
    this.hotSpot = hotSpot;
    if (!arrives) {
      if (!this.shown && !this.blocked && this.timer === undefined) {
        this.wait(button);
      }
      return;
    }

    this.blocked = false;
    if (this.shown || this.showsAtOnce) {
      this.showsAtOnce = false;
      this.stopTimer();
      this.show(button, hotSpot);
    } else if (this.waitsFor !== button || this.timer === undefined) {
      this.wait(button);
    }
  }

  /**
   * The pointer has left the buttons: onto the options box if told so,
   * otherwise onto a part that ends the tips at once. A shown tip goes; a
   * wait runs on.
   */
  leave(toOptions: boolean): void {
    const up = this.shown || this.showsAtOnce;
    this.button = undefined;
    this.blocked = false;
    this.showsAtOnce = toOptions && up;
    this.hide();
  }

  /**
   * The pointer has moved onto the given button, or off the buttons, while
   * a button that was pressed on the tool box is held.
   */
  drag(button: T | undefined): void {
    if (this.blocked && button !== undefined) {
      this.button = button;
    }
  }

  /**
   * A key was pressed: a shown tip goes, a tip that waits to show comes at
   * its time.
   */
  key(): void {
    if (this.shown) {
      this.showsAtOnce = false;
      this.hide();
    }
  }

  /**
   * A button of the pointer was pressed on the tool box: the tip goes or
   * its wait stops, and it does not come back on the same button. The tip
   * of the next button the pointer moves to without leaving the buttons
   * shows at once.
   */
  press(): void {
    this.stopTimer();
    this.blocked = true;
    this.showsAtOnce = true;
    this.hide();
  }

  /**
   * Hides the tip, stops its wait and forgets the button.
   */
  reset(): void {
    this.stopTimer();
    this.button = undefined;
    this.blocked = false;
    this.showsAtOnce = false;
    this.hide();
  }

  /** Begins a full wait for the given button. */
  private wait(button: T): void {
    this.stopTimer();
    this.waitsFor = button;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (this.button === button && this.hotSpot && !this.blocked) {
        this.show(button, this.hotSpot);
      } else {
        this.hear(false);
      }
    }, TOOL_TIP_DELAY);
    this.hear(true);
  }

  private show(button: T, hotSpot: Point): void {
    this.shown = true;
    this.hear(true);
    this.view.show(button, hotSpot);
  }

  /** Hides a shown tip; the page is heard on while a wait runs. */
  private hide(): void {
    if (this.shown) {
      this.shown = false;
      this.view.hide();
    }
    if (this.timer === undefined) {
      this.hear(false);
    }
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
    this.waitsFor = undefined;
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
