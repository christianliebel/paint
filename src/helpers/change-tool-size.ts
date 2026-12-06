import type { DrawingContext } from '../models/drawing-context';

/**
 * The smallest size of the airbrush. The other sizes go down to one pixel.
 */
const SMALLEST_AIRBRUSH = 2;

/**
 * The steps by which the keys of the numeric keypad change the size of the
 * selected tool.
 */
const KEYPAD_STEPS: Record<string, number> = {
  NumpadAdd: 1,
  NumpadSubtract: -1,
};

/**
 * The steps by which the characters typed in the main block of the keyboard
 * change the size of the selected tool.
 */
const CHARACTER_STEPS: Record<string, number> = { '+': 1, '-': -1 };

/**
 * Returns by how many pixels a key press changes the size of the selected
 * tool, or 0 if it is not a key for that.
 *
 * Measured in Windows 95 Paint: the plus and the minus key of the numeric
 * keypad make the tool one pixel larger or smaller, but not together with
 * Ctrl, Shift or Alt.
 *
 * Unlike Windows 95, Paint also accepts a plus or a minus that is typed in
 * the main block of the keyboard, because many keyboards have no numeric
 * keypad. Which key that is depends on the keyboard layout, and some layouts
 * need Shift for the plus. With Ctrl, plus and minus stay what they are in a
 * browser: they zoom the page.
 *
 * Keys that are typed into a text field belong to that field.
 */
export function getToolSizeStep(event: KeyboardEvent): number {
  if (event.ctrlKey || event.altKey || event.metaKey || isTyping(event)) {
    return 0;
  }

  if (event.code.startsWith('Numpad')) {
    return event.shiftKey ? 0 : (KEYPAD_STEPS[event.code] ?? 0);
  }
  return CHARACTER_STEPS[event.key] ?? 0;
}

/**
 * Makes the selected tool larger or smaller by the given number of pixels and
 * returns whether the tool has a size that can be changed this way.
 *
 * Measured in Windows 95 Paint: the Line and Curve tools and the four shape
 * tools change the line width they share, the Pencil, the Brush, the Eraser
 * and the Airbrush each change a size of their own. The Brush keeps its
 * shape. The other tools have no such size. No size gets smaller than one
 * pixel, that of the Airbrush not smaller than two. The sizes are not limited
 * to the ones the tool box offers, and no upper limit showed up to 150 pixels
 * for the line width and up to 70 pixels for the sizes of the Brush, of the
 * Eraser and of the Airbrush.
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
    case 'pencil':
      drawingContext.pencilSize = resize(drawingContext.pencilSize);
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
 * Returns a text for the size the selected tool draws with, together with the
 * shape for the Brush. It is empty for a tool without such a size. The text
 * only serves to tell whether the size has changed.
 */
export function getToolSize(drawingContext: DrawingContext): string {
  const { tool, brush } = drawingContext;
  switch (tool.size) {
    case 'line-width':
      return `${drawingContext.lineWidth}`;
    case 'pencil':
      return `${drawingContext.pencilSize}`;
    case 'brush':
      return `${brush.type} ${brush.size}`;
    case 'eraser':
      return `${drawingContext.eraserSize}`;
    case 'airbrush':
      return `${drawingContext.airbrushSize}`;
    default:
      return '';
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
