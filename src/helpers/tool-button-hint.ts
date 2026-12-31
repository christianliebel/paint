import type { DrawingContext } from '../models/drawing-context';
import { MAGNIFIER } from '../tools/all';
import { isPointerHeld } from './is-pointer-held';

/**
 * How long the pointer rests on a tool button before its hint shows in the
 * status bar, in milliseconds.
 *
 * Measured in Windows 95 Paint (2 of 2 each): with the hint of a clicked
 * button kept, a pass of the pointer over two other buttons without a rest
 * keeps it, and so does a wait of 0.2 seconds between two moves on another
 * button; after a wait of 0.5 seconds there, the idle text showed once the
 * pointer had left it (the waits are those between the moves, not timed
 * rests). Not measured: the exact delay; 0.3 seconds here.
 */
export const TOOL_BUTTON_HINT_DELAY = 300;

/**
 * What a button of the tool box puts into the left part of the status bar:
 * its hint once the pointer has rested on it, see TOOL_BUTTON_HINT_DELAY.
 *
 * Measured in Windows 95 Paint: the hint of a button that was clicked stays
 * when the pointer leaves the button, also over the picture (the Magnifier
 * and the Pencil one reading each; the Magnifier resting, held, moved and
 * released on the picture 3 of 3). The same holds for the buttons of the
 * other 14 tools, at the tool box's margin, over the picture, over the grey
 * area beside it, over the menu bar with no menu open and over a colour
 * well (2 of 2). A stroke on the picture, the key A and a colour well under
 * the pointer keep the hint as well (2 of 2). It ends, and the idle text
 * shows afterwards, when a menu is opened by its key and closed by Esc
 * (the menu bar puts the idle text back as it closes), and when the pointer
 * enters another button and leaves it (that button puts the idle text back
 * as it is left), 2 of 2. A second click on the Magnifier's button, which
 * goes back to the tool before, keeps the Magnifier's hint at the margin
 * and over the picture (2 of 2). A button the pointer rested on without a
 * click puts back the status bar's idle text when the pointer leaves it
 * (1 reading, then 2 of 2). While a button of the Magnifier is held
 * in the picture, the buttons of the tool box under the pointer change
 * nothing, also after the release over them (3 of 3). Not measured: the
 * buttons under the pointer while another tool is dragged.
 *
 * Measured as well (2 of 2 each): the kept text is the hint of the last
 * clicked button also when a tool is chosen without a click on its button:
 * Esc with the Magnifier chosen, a click with it on the picture and a pick
 * with Pick Color go back to the tool before and keep the hint of the
 * Magnifier or of Pick Color. A dialog opened by its key and closed by Esc
 * (Ctrl+E, Ctrl+W) keeps the hint, and so do Esc alone, Shift, Delete
 * without a selection and Ctrl+Z. A context menu leaves the field as it was
 * while it shows, and Esc puts the idle text back. A menu opened by a click
 * on its title ends the hint like one opened by its key: an empty field
 * while the title or menu is active, the idle text once it closes; F10 and
 * Alt do the same. A right click on a button chooses no tool: the idle text
 * afterwards comes from the pointer that rested on the button and left it.
 * Here the menu bar puts the idle text back as it closes, see
 * takesHelpText(), and so does the context menu. A wait of 0.8 seconds on
 * the chosen button itself, without a click, and the pointer leaving it
 * give the idle text as well; a pass down into the colour box and back,
 * and a wait of 0.8 seconds on the tool box's margin after a pass, keep
 * the hint (2 of 2 each), as does a colour well under the pointer (2 of
 * 2).
 *
 * Not measured: the exact delay before a button's hint shows, see
 * TOOL_BUTTON_HINT_DELAY. Not measured: a context menu closed by a click
 * outside it, which puts the idle text back here as Esc does. Not
 * measured: a click on a button before its hint has shown, which shows the
 * hint at once here. Not measured: moves within a button while its hint
 * waits, which do not begin the wait again here.
 */
export class ToolButtonHint {
  private shown = false;
  private clicked = false;
  private wait?: ReturnType<typeof setTimeout>;

  /**
   * @param show Puts the given hint into the status bar, or the idle text
   * for undefined.
   * @param delay How long the pointer rests on the button before its hint
   * shows, see TOOL_BUTTON_HINT_DELAY.
   */
  constructor(
    private readonly show: (hint?: string) => void,
    private readonly delay = TOOL_BUTTON_HINT_DELAY,
  ) {}

  /**
   * Begins the wait for the hint as the pointer enters the button; nothing
   * while a press of the Magnifier is held.
   */
  enter(hint: string, drawingContext?: DrawingContext): void {
    this.clicked = false;
    this.cancel();
    if (drawingContext && isMagnifierHeld(drawingContext)) {
      return;
    }
    this.wait = setTimeout(() => {
      this.wait = undefined;
      this.shown = true;
      this.show(hint);
    }, this.delay);
  }

  /**
   * A click on the button keeps its hint, and shows it at once if it has
   * not shown yet.
   */
  click(hint: string): void {
    this.clicked = true;
    if (this.wait !== undefined) {
      this.cancel();
      this.show(hint);
    }
  }

  /**
   * Puts the status bar's idle text back as the pointer leaves the button,
   * if its hint showed and it was not clicked.
   */
  leave(): void {
    this.cancel();
    if (this.shown && !this.clicked) {
      this.show();
    }
    this.shown = false;
  }

  /** Stops the wait for the hint, as when the button goes away. */
  cancel(): void {
    clearTimeout(this.wait);
    this.wait = undefined;
  }
}

function isMagnifierHeld(drawingContext: DrawingContext): boolean {
  return isPointerHeld(drawingContext) && drawingContext.tool === MAGNIFIER;
}
