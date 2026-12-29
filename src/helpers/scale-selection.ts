import type { DrawingContext } from '../models/drawing-context';
import type { Box } from '../models/selection';
import { getToolSizeStep } from './change-tool-size';
import { isPointerHeld } from './is-pointer-held';
import { liftSelection, stretchSelection } from './selection';
import { forgetLeftOutline } from './selection-outline';

/**
 * The largest width or height a box gets with the plus key.
 *
 * Not measured as a limit: Windows 95 Paint doubled a box up to 8192 pixels
 * and back again exactly. At 16384 pixels its frame was drawn in the wrong
 * place and the box was lost. A larger box would need more memory than a
 * browser gives a picture, so the key does nothing then.
 */
const LARGEST_SIZE = 8192;

/**
 * Returns whether a key press makes the selected box larger (1) or smaller
 * (-1), or 0 if it is not a key for that.
 *
 * Measured in Windows 95 Paint: the plus and the minus key of the numeric
 * keypad, without Ctrl, Shift or Alt. Together with Ctrl, Shift or Alt they
 * do nothing to the box, and neither do the plus and the minus of the main
 * block of the keyboard, with or without Ctrl. A key that is held scales
 * the box again with every repeat of the keyboard.
 *
 * Unlike Windows 95, Paint also accepts a plus or a minus that is typed in
 * the main block of the keyboard, because many keyboards have no numeric
 * keypad. These are the same keys that change the size of the selected
 * tool, see getToolSizeStep(): which key that is depends on the keyboard
 * layout, and some layouts need Shift for the plus. With Ctrl, plus and
 * minus stay what they are in a browser: they zoom the page.
 */
export function getSelectionScaleStep(event: KeyboardEvent): number {
  return getToolSizeStep(event);
}

/**
 * Returns the box after a press of the plus key (step 1) or of the minus key
 * (step -1).
 *
 * Measured in Windows 95 Paint: plus doubles the width and the height, minus
 * halves them, a half pixel rounded up, so a box never gets smaller than one
 * pixel. The box keeps its middle: each side moves by half of what the size
 * changes by, rounded towards 0. So a box of 31 pixels gets 16 at 7 pixels
 * further in, one of 15 gets 30 at 7 pixels further out, and one of 1 gets 2
 * at the same place.
 */
export function getScaledBox(box: Box, step: number): Box {
  const scale = (size: number): number =>
    step > 0 ? size * 2 : Math.ceil(size / 2);
  const width = scale(box.width);
  const height = scale(box.height);
  return {
    x: box.x + Math.trunc((box.width - width) / 2),
    y: box.y + Math.trunc((box.height - height) / 2),
    width,
    height,
  };
}

/**
 * Makes the selected box larger or smaller, see getScaledBox(), and returns
 * whether there was a box for that.
 *
 * Measured in Windows 95 Paint: every press stretches the box as it is then,
 * by the rule of the frame's handles, see stretchSelection(). A box that has
 * not been moved leaves the picture as it is: its pixels stay there, as for a
 * copy, and the box floats above them. A box that was moved before keeps the
 * hole it left. The frame goes around the new box. Measured in Windows 95
 * Paint at True Color: a box with the transparent option shows only its
 * dark pixels, and the picture below where they are light, see
 * stretchSelection(); one with the opaque option shows every pixel. Undo
 * right after the key takes back the selection with its scale, as here.
 *
 * Measured in Windows 95 Paint: while the box is held by a mouse button, the
 * keys make it larger or smaller around its middle as well, whether the
 * pointer has moved it yet or not, see SelectTool. While a handle of the
 * frame is held, the box is shown scaled, but the release stretches the box
 * as it was before, see SelectTool.onScaleWhileHeld(). While a new box is
 * dragged out, they change nothing.
 *
 * Measured in Windows 95 Paint, not built: the plus key on an area of the
 * Free-Form Select tool that lay in the picture makes it a copy that is on
 * no list of steps, unlike a box of the Select tool. Undo right afterwards
 * takes back the scaled area and the step before it together, and Repeat
 * gives that step back without the area. Esc puts the area down without a
 * step, so Undo afterwards does the same. A press outside of it drops the
 * area: the picture shows as it was, and nothing is recorded. Del removes
 * the area and clears nothing, and that is one step that shows nothing. A
 * move afterwards makes the area, let go of, one step that holds it, and
 * so does showing the picture in another size, also choosing the
 * Magnifier, which puts the area down where it lies, as here. Here
 * the area is a step as the box is: Undo after the key, with or without
 * Esc, takes back only the area, and a press outside of it puts it down;
 * Del and a move count as in Windows 95 Paint. Measured in Windows 95
 * Paint: the scaled area shows each pixel of its box doubled where that
 * pixel is dark, and the picture below where it is light, without a hole,
 * see stretchSelection(). Not built: a frame of 49 by 37 pixels at
 * (97, 97) becomes one of 98 by 74 pixels at (73, 79); here the scaled
 * area also shows a top row and a left column of the secondary color and
 * a row more.
 */
export function scaleSelection(
  drawingContext: DrawingContext,
  step: number,
): boolean {
  const { selection, tool } = drawingContext;
  if (!selection) {
    return false;
  }

  const box = getScaledBox(selection, step);
  if (Math.max(box.width, box.height) > LARGEST_SIZE) {
    return true;
  }

  // While a button is held, the tool says whether it holds the box itself.
  if (
    isPointerHeld(drawingContext) &&
    !tool.instance?.onScaleWhileHeld?.(drawingContext)
  ) {
    return false;
  }

  // Measured in Windows 95 Paint with the Select tool: the outline that
  // Esc has left after the drag of a handle goes with the plus and with the
  // minus key, see SelectTool.onDragCancel(), and so does the one of the
  // Free-Form Select tool (one reading each). Not measured: a key while a
  // handle is held, which takes it away here as well.
  forgetLeftOutline(drawingContext);
  liftSelection(drawingContext, true);
  // A box of one pixel stays as it is with the minus key: nothing is
  // stretched then, and an area keeps its path.
  if (box.width !== selection.width || box.height !== selection.height) {
    stretchSelection(drawingContext, box);
  }
  return true;
}
