import type { Point } from '../models/point';

/**
 * How long the pointer rests on a tool button before its tool tip shows, in
 * milliseconds.
 *
 * Measured in Windows 95 Paint, one picture per run at a set time, the
 * times counted from the return of the move command, which came about 80
 * ms after the pointer's last message for a jump onto the button and about
 * 30 ms after it for moves of 2 pixels within the button; each picture
 * began at its time and was taken up to about 45 ms later. After the jump:
 * no tip at 0.50 seconds (2 of 2), the tip and the button's text in the
 * status bar at 0.55 seconds (2 of 2) and later (6 of 6). After the moves:
 * no tip at 0.50 to 0.54 seconds (4 of 4) and at 0.597 seconds (1 of 1),
 * the tip at 0.599 seconds (1) and later (2 of 2). From the last message
 * that is no tip at about 0.58 and 0.63 seconds, the tip by about 0.67
 * seconds in both. An older reading of about 1.1 seconds came from
 * pictures taken every 40 to 50 ms, which slow the guest down (back to
 * back, the same scenes gave 1.2 to 1.5 seconds). Not measured: the exact
 * time between those bounds; 0.64 seconds here.
 */
export const TOOL_TIP_DELAY = 640;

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
 * - The tool box keeps the place it last saw the pointer at over a tool
 *   button or over the options box below the buttons. A pointer message
 *   over a button at another place begins a full wait of TOOL_TIP_DELAY;
 *   one at the same place does nothing. So every move within a button,
 *   even of 1 pixel and also 1 pixel away and back, begins the wait again,
 *   and the tip shows TOOL_TIP_DELAY after the last move, placed by the
 *   pointer's hot spot. It stays while the pointer rests (still after 32
 *   and after 90 seconds).
 * - Moves within the button keep a shown tip where it is (1 pixel, and
 *   moves of 1 pixel for 2 seconds).
 * - A move to another button while a tip shows brings that button's tip at
 *   once, placed by the new pointer. Without a shown tip, another button
 *   always begins a full wait.
 * - Moves over the picture, the colour box and the tool box's empty part
 *   do not change the kept place, and a wait runs on there: back on the
 *   button at exactly the pixel left, the tip shows when the wait ends;
 *   back at another pixel (1 or 5 pixels away), a full wait begins. If the
 *   wait ended while the pointer was off, no tip showed, and back on the
 *   button, at the same pixel or not, a full wait begins. A shown tip goes
 *   at once on the picture; over the colour box and the empty part it was
 *   often still there in the first picture and gone by 0.10 to 0.18
 *   seconds, which is not built: here it goes at once there as well. Back
 *   on a button, the full delay applies again (after 0.14, 0.34, 1.5 and 3
 *   seconds outside).
 * - Moves over the options box change the kept place: back on the button
 *   from there, at the same pixel or not, a full wait begins. A shown tip
 *   goes there as well, but back on a button its tip shows at once (after
 *   2 and 3.1 seconds there).
 * - A key (Shift, Ctrl, x) removes a shown tip, and it stays away while the
 *   pointer rests. A move within the same button, onto another one or off
 *   the buttons and back brings a tip again after the full delay, placed by
 *   the new pointer. A key pressed before the tip shows neither stops nor
 *   restarts the delay: the tip comes at its time.
 * - A press of the mouse button on a tool button, before or after its tip
 *   showed, removes the tip or stops its wait; after the release, no tip
 *   comes while the pointer rests on the button or moves within it. Held
 *   onto another button and released there, that button counts as the
 *   pressed one: no tip comes, also after a move within it. From there, a
 *   move onto another button brings that button's tip at once, also after
 *   10 seconds of rest; a move off the buttons onto the picture ends that:
 *   back on a button, the full delay.
 *
 * Not measured:
 * - Whether the tip goes after some time longer than 90 seconds: it stays.
 * - Rests longer than 10 seconds after a press: the next button's tip
 *   still shows at once.
 * - That no tip shows while the pointer keeps moving within a button
 *   follows from the rule above; it was read only at the moves' end.
 * - The options box, the colour box and the empty part after a press, and
 *   the options box before a tip showed apart from the place: the options
 *   box keeps the tips at once after a press as well, the others end it;
 *   a wait runs on over all of them.
 * - A drag held off the buttons does not count, and moves while a button
 *   is held do not change the kept place.
 * - A press on the tool box beside the buttons counts like one on a button.
 * - A scroll of the page or of a part of it that holds the tool box, which
 *   moves the buttons under the tip, and a resize of the page: they remove
 *   the tip, forget its wait and the kept place (see reset()). Other
 *   scrolls do nothing. Known gap: buttons that move under a resting
 *   pointer in other ways, without a pointer message, still show the tip
 *   of the button the pointer was over.
 */
export class ToolTipTimer<T> {
  /** The button under the pointer, if any. */
  private button?: T;
  /** The place last seen over a button or the options box. */
  private place?: Point;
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
  /** Set while the menu bar is active, see holdBack(). */
  private heldBack = false;
  /** Set when the pointer came onto its button while the bar was active. */
  private arrivedHeld = false;

  constructor(private readonly view: ToolTipView<T>) {}

  /**
   * The pointer has moved to the given point, over the given button or, if
   * none is given, off the buttons onto a part that ends the tips at once,
   * see leave().
   */
  move(button: T | undefined, hotSpot: Point): void {
    if (button === undefined) {
      this.leave(false, hotSpot);
      return;
    }

    const arrives = button !== this.button;
    const moved = !this.isKeptPlace(hotSpot);
    this.button = button;
    this.place = hotSpot;
    if (this.heldBack) {
      if (arrives) {
        this.arrivedHeld = true;
        this.blocked = false;
      }
      return;
    }
    if (!arrives) {
      if (moved && !this.shown && !this.blocked) {
        this.wait(button);
      }
      return;
    }

    this.blocked = false;
    if (this.shown || this.showsAtOnce) {
      this.showsAtOnce = false;
      this.stopTimer();
      this.show(button, hotSpot);
    } else if (moved || this.waitsFor !== button || !this.timer) {
      this.wait(button);
    }
  }

  /**
   * The pointer has left the buttons for the given place: onto the options
   * box if told so, otherwise onto a part that ends the tips at once and
   * keeps the place last seen on a button. A shown tip goes; a wait runs
   * on.
   */
  leave(toOptions: boolean, hotSpot: Point): void {
    const up = this.shown || this.showsAtOnce;
    this.button = undefined;
    this.blocked = false;
    this.showsAtOnce = toOptions && up;
    if (toOptions) {
      this.place = hotSpot;
    }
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
   * The menu bar has become active or ended: while it is active, no tip
   * shows and none waits. When it ends, the tip of the button under the
   * pointer shows at once if the pointer came onto that button while the
   * bar was active; if it rested there since before, no tip shows until
   * the pointer moves, and then after the full delay.
   *
   * Measured in Windows 95 Paint (2 of 2 each): with the bar active by an
   * Alt pressed and released alone or by F10, the pointer moved onto Line,
   * Fill With Color and the Magnifier brought no tip; Esc, which ended the
   * bar, brought the tip of the button under the pointer at once, without
   * a move, and the next Esc took it away. With the pointer resting on
   * Line and its tip shown, Alt+V took the tip away; none showed within 3
   * seconds, also after a move of 1 pixel. With a menu open, the first Esc
   * closed it and left the bar active, without a tip; the second ended
   * the bar and brought the tip. With the pointer resting on Line and its
   * tip shown, Alt and Right twice took the tip away; Alt or Esc then
   * ended the bar without a tip, also after 1 second (1 of 1 each); a move
   * of 1 or 2 pixels brought the tip about 1 second later (2 of 2 each;
   * read with pictures that slow the guest down, see TOOL_TIP_DELAY).
   * Not measured: a move within the button while the bar is active, which
   * here brings no tip at its end either; a pointer that rested on a
   * button, left it and came back while the bar was active, whose tip
   * shows at once here; a menu closed by a click outside it, after which a
   * tip waits the full delay here.
   */
  holdBack(held: boolean): void {
    if (held === this.heldBack) {
      return;
    }
    this.heldBack = held;
    const arrived = this.arrivedHeld;
    this.arrivedHeld = false;
    if (held) {
      this.stopTimer();
      this.showsAtOnce = false;
      this.hide();
    } else if (
      arrived &&
      this.button !== undefined &&
      this.place &&
      !this.blocked
    ) {
      this.show(this.button, this.place);
    }
  }

  /**
   * Hides the tip, stops its wait and forgets the button.
   */
  reset(): void {
    this.stopTimer();
    this.button = undefined;
    this.place = undefined;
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
      if (this.button === button && this.place && !this.blocked) {
        this.show(button, this.place);
      } else {
        this.hear(false);
      }
    }, TOOL_TIP_DELAY);
    this.hear(true);
  }

  private isKeptPlace(hotSpot: Point): boolean {
    return this.place?.x === hotSpot.x && this.place.y === hotSpot.y;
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
