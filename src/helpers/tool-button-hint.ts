import type { DrawingContext } from '../models/drawing-context';
import { MAGNIFIER } from '../tools/all';
import { isPointerHeld } from './is-pointer-held';

/**
 * What a button of the tool box puts into the left part of the status bar:
 * its hint while the pointer is over it.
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
 * takesHelpText(), and so does the context menu.
 */
export class ToolButtonHint {
  private shown = false;
  private clicked = false;

  /**
   * Returns the hint to show as the pointer enters the button, or undefined
   * if the status bar keeps what it shows.
   */
  enter(hint: string, drawingContext?: DrawingContext): string | undefined {
    this.clicked = false;
    this.shown = !drawingContext || !isMagnifierHeld(drawingContext);
    return this.shown ? hint : undefined;
  }

  click(): void {
    this.clicked = true;
  }

  /**
   * Returns whether the status bar's text is put back as the pointer
   * leaves the button.
   */
  leave(): boolean {
    const resets = this.shown && !this.clicked;
    this.shown = false;
    return resets;
  }
}

function isMagnifierHeld(drawingContext: DrawingContext): boolean {
  return isPointerHeld(drawingContext) && drawingContext.tool === MAGNIFIER;
}
