import type { DrawingContext } from '../models/drawing-context';
import { MAGNIFIER } from '../tools/all';
import { isPointerHeld } from './is-pointer-held';

/**
 * What a button of the tool box puts into the left part of the status bar:
 * its hint, which shows together with its tool tip, see ToolTipTimer.
 *
 * Measured in Windows 95 Paint, one picture per run at a set time: the
 * button's text and its tool tip come together, not before the tip's delay
 * after the pointer's last move (TOOL_TIP_DELAY; no text 0.50 seconds
 * after the move command had returned, the text 0.55 seconds after it, 2
 * of 2 each),
 * never while the pointer moves, and every move within the button, also
 * one of 2 pixels, begins the wait again (3 of 3, and probes 8). With the
 * hint of another button kept, the field changes to the hovered button's
 * own text after the same delay (probes 2 of 2 and 6 of 6), and the idle
 * text shows as the pointer leaves it (10 of 10). Once a text and its tip
 * show, a move onto the next button shows that button's text and tip at
 * once, without a new wait (8 of 8 within 50 to 300 ms). A colour well
 * and a menu title with no menu open show the idle text (3 of 3 each). A
 * pass of the pointer over two other buttons without a rest keeps a kept
 * hint, and so does a wait of 0.2 seconds between two moves on another
 * button; after a wait of 0.5 seconds there, the idle text showed once the
 * pointer had left it (2 of 2 each; the waits are those between the moves,
 * which with the next move reach the delay).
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
 * buttons under the pointer while another tool is dragged. Not measured:
 * the tool tip of the button the Magnifier's press was released on, which
 * comes after the tip's delay here while the Magnifier's hint stays, also
 * after a move within the button, as before.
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
 * Not measured: the exact delay before a button's text shows, see
 * TOOL_TIP_DELAY. Not measured: when the text of the next button stops
 * coming at once; here it follows the tool tip, which waits the full delay
 * again after the pointer was off the buttons. Not measured: buttons other
 * than Line, Curve and Brush, which show their text the same way here. Not
 * measured: a key that takes a shown tip away, which keeps the text here.
 * Not measured: the delay after the menu bar has ended. Not measured: a
 * context menu closed by a click outside it, which puts the idle text back
 * here as Esc does. Not measured: a click on a button before its text has
 * shown, which shows it at once here.
 *
 * Measured in Windows 95 Paint with the menu bar (2 of 2 each): with the
 * pointer resting on Line since before the bar became active, the Esc or
 * the second Alt that ended it gave the idle text and no tip, and a move
 * of 1 or 2 pixels then brought Line's tip and text TOGETHER; with the
 * pointer moved onto a tool while the bar was active, the Esc that ended
 * it, and Enter or a grey entry's letter on a separator of Edit's menu,
 * brought the tool's tip and text at once. An entry chosen by the keys,
 * with the pointer resting on Line, left the idle text and no tip at 2 and
 * at 4 seconds (8 of 8), and a move of 1 pixel brought Line's text and tip
 * together (4 of 4). A click on the Pencil's button while the bar was
 * active (Alt alone, or a menu open) ended the bar and chose the Pencil in
 * the same click; its text showed at once and stayed, with no tip after 2
 * seconds on the button, at the margin and over the picture (4 of 4 each),
 * as the kept hint of a clicked button. A click on the status bar or on
 * the picture ended the bar with the idle text, and a rest on Line then
 * brought its text and tip together (6 of 6). Here the bar takes the field
 * while it is active and gives it back as it ends, see menuBarTookField(),
 * so the text comes again with the next tip.
 */
export class ToolButtonHint {
  /** Set while the pointer is on the button and may bring its text. */
  private armed = false;
  private shown = false;
  private clicked = false;
  /** Set while the text had shown before the menu bar took the field. */
  private shownBeforeBar = false;

  /**
   * @param show Puts the given hint into the status bar, or the idle text
   * for undefined.
   */
  constructor(private readonly show: (hint?: string) => void) {}

  /**
   * The pointer enters the button; nothing comes of it while a press of
   * the Magnifier is held. A pointer with a button held, or a finger,
   * shows the text at once, see showsAtOnce().
   */
  enter(
    hint: string,
    drawingContext?: DrawingContext,
    pointer?: EnteringPointer,
  ): void {
    this.clicked = false;
    this.shownBeforeBar = false;
    this.armed = !drawingContext || !isMagnifierHeld(drawingContext);
    if (pointer && showsAtOnce(pointer)) {
      this.tipShown(hint);
    }
  }

  /** The button's tool tip shows: its text goes into the status bar. */
  tipShown(hint: string): void {
    if (this.armed && !this.shown) {
      this.shown = true;
      this.show(hint);
    }
  }

  /**
   * A button of the pointer is pressed on the button: its text shows at
   * once if it has not shown yet.
   *
   * Not measured: a press of any button before the text has shown, which
   * shows the text at once here, as before; a middle or right press then
   * puts the idle text back as the pointer leaves, as before. Not measured:
   * such a press after the menu bar ended with the pointer resting on the
   * button since before, which shows nothing here, as before.
   */
  press(hint: string): void {
    if (!this.shownBeforeBar) {
      this.tipShown(hint);
    }
  }

  /**
   * A click on the button keeps its text, and shows it at once if it has
   * not shown yet.
   */
  click(hint: string): void {
    this.clicked = true;
    if (this.armed && !this.shown) {
      this.show(hint);
    }
  }

  /**
   * The menu bar has become active or ended and shows its own text in the
   * status bar: the button's text comes again with its next tip, and a
   * click before keeps it no longer.
   *
   * Measured in Windows 95 Paint (2 of 2 each): the menu mode ends the
   * kept hint of the button clicked last, and a right click on a button
   * gives only what the hover gives: its text on the button, the idle text
   * at the margin and over the picture.
   */
  menuBarTookField(): void {
    this.shownBeforeBar ||= this.shown;
    this.shown = false;
    this.clicked = false;
  }

  /**
   * Puts the status bar's idle text back as the pointer leaves the button,
   * if its text showed and it was not clicked.
   */
  leave(): void {
    if (this.shown && !this.clicked) {
      this.show();
    }
    this.armed = false;
    this.shown = false;
    this.shownBeforeBar = false;
  }
}

/** What the button is told of a pointer that enters it. */
export interface EnteringPointer {
  pointerType: string;
  buttons: number;
}

/**
 * Returns whether the text of a button shows as soon as the given pointer
 * enters it, without the tool tip.
 *
 * Not measured: a pointer that enters with a button held, as a stroke
 * dragged over the tool box; its text shows at once here, as before. A
 * finger, which Windows 95 does not know and which brings no tool tip:
 * its tap shows the text at once, and the idle text comes back as the
 * finger goes up, before the click, as before.
 */
export function showsAtOnce({
  pointerType,
  buttons,
}: EnteringPointer): boolean {
  return buttons !== 0 || pointerType === 'touch';
}

function isMagnifierHeld(drawingContext: DrawingContext): boolean {
  return isPointerHeld(drawingContext) && drawingContext.tool === MAGNIFIER;
}
