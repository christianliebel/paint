import type { DrawingContext } from '../models/drawing-context';

/**
 * The smallest size of the airbrush. The other sizes go down to one pixel.
 */
const SMALLEST_AIRBRUSH = 2;

/**
 * Returns by how many pixels a key press changes the size of the selected
 * tool, or 0 if it is not a key for that.
 *
 * Measured in Windows 95 Paint: the plus and the minus key of the numeric
 * keypad make the tool one pixel larger or smaller. The plus and the minus
 * key of the main block do nothing, and neither do the keys of the keypad
 * together with Ctrl, Shift or Alt. Keys that are typed into a text field
 * belong to that field.
 */
export function getToolSizeStep(event: KeyboardEvent): number {
  const hasModifier =
    event.ctrlKey || event.altKey || event.shiftKey || event.metaKey;
  if (hasModifier || isTyping(event)) {
    return 0;
  }

  if (event.code === 'NumpadAdd') {
    return 1;
  }
  return event.code === 'NumpadSubtract' ? -1 : 0;
}

/**
 * Makes the selected tool larger or smaller by the given number of pixels and
 * returns whether the tool has a size that can be changed this way.
 *
 * Measured in Windows 95 Paint: the Line and Curve tools and the four shape
 * tools change the line width they share, the Brush, the Eraser and the
 * Airbrush each change a size of their own. The Brush keeps its shape. The
 * other tools have no such size. No size gets smaller than one pixel, that of
 * the Airbrush not smaller than two. The sizes are not limited to the ones
 * the tool box offers, and no upper limit showed up to 150 pixels for the
 * line width and up to 70 pixels for the other sizes.
 */
export function changeToolSize(
  drawingContext: DrawingContext,
  step: number,
): boolean {
  const { tool, brush } = drawingContext;
  const resize = (size: number, smallest = 1): number =>
    Math.max(smallest, size + step);

  switch (tool.size) {
    case 'line-width':
      drawingContext.lineWidth = resize(drawingContext.lineWidth);
      return true;
    case 'brush':
      drawingContext.brush = { ...brush, size: resize(brush.size) };
      return true;
    case 'eraser':
      drawingContext.eraserSize = resize(drawingContext.eraserSize);
      return true;
    case 'airbrush':
      drawingContext.airbrushSize = resize(
        drawingContext.airbrushSize,
        SMALLEST_AIRBRUSH,
      );
      return true;
    default:
      return false;
  }
}

/**
 * Returns whether the key press goes to a field the user types into.
 */
function isTyping(event: KeyboardEvent): boolean {
  // Inside a component, the event's target is the component, not the field.
  const [target] = event.composedPath() as Partial<HTMLElement>[];
  return (
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '') ||
    target?.isContentEditable === true
  );
}
