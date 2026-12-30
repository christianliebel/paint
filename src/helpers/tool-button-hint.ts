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
 * released on the picture 3 of 3). A button the pointer rested on without a
 * click puts back the status bar's idle text when the pointer leaves it (1
 * reading). While a button of the Magnifier is held
 * in the picture, the buttons of the tool box under the pointer change
 * nothing, also after the release over them (3 of 3). Not measured: the
 * buttons under the pointer while another tool is dragged. Not measured:
 * the buttons of the other tools, which keep their hint the same way here.
 * Not measured: a second click on the Magnifier's button, which goes back
 * to the tool before, after which the Magnifier's button keeps its hint
 * the same way here.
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
