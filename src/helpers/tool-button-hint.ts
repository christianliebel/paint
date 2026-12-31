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
 * buttons under the pointer while another tool is dragged. Not measured: a
 * tool chosen without a click on its button (Esc with the Magnifier, or a
 * click with it on the picture), which keeps the status bar's text here.
 * Not measured: a dialog opened by its key and closed, which keeps the hint
 * here. Not measured: a context menu, which puts the idle text back here as
 * it closes. Not measured: a right click on a button, after which the idle
 * text comes back here as the pointer leaves it. Not measured: a menu
 * opened by the mouse, which ends the hint here as one opened by its key
 * does. Not measured: keys other than A, which keep the hint here unless
 * they work the menu bar. Not measured: the pointer passing over another
 * button on its way, which ends the hint here as a hover does.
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
