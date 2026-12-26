import { SaveAction } from '../menus/file/save';
import type { DrawingContext } from '../models/drawing-context';
import { showMessageBox } from './message-box';

/**
 * Returns whether closing the document would lose changes to the picture that
 * have not been saved. While the application closes on the user's request,
 * nothing is left to ask about.
 *
 * A shape that a tool is still drawing does not count. Measured in Windows 95:
 * with a saved picture and an open polygon or an unfinished curve, Paint exits
 * without a question, and File > Open only asks because it closes the polygon
 * first.
 *
 * A selected box that has been moved does count, although it is not part of
 * the picture yet: with a saved picture and such a box, Paint asks.
 *
 * So does an open box that holds typed text: in Windows 95 Paint, Alt+F4
 * draws the text into the picture before it asks. The browser closes a tab
 * without giving the text that chance, so the text counts as it is. Not
 * measured: Alt+F4 with typed text on a saved picture; the text is a step
 * once it is drawn, and every step marks the picture changed.
 */
export function hasUnsavedChanges(drawingContext: DrawingContext): boolean {
  const { document, element, selection } = drawingContext;
  return (
    !document.closing &&
    (document.dirty || !!selection?.pixels || !!element?.holdsTypedText)
  );
}

export async function handleUnsavedChanges(
  drawingContext: DrawingContext,
): Promise<void> {
  if (!hasUnsavedChanges(drawingContext)) {
    return;
  }

  const result = await showMessageBox(
    drawingContext.element,
    `Save changes to ${drawingContext.document.title}?`,
    'warning',
    'Paint',
    'yes-no-cancel',
  );

  // Closing the prompt via its title bar yields no result. Like Cancel, this
  // must not discard the unsaved changes.
  if (result !== 'yes' && result !== 'no') {
    throw Error('User cancelled operation.');
  }

  if (result === 'yes') {
    await new SaveAction().execute(drawingContext);
  }
}
