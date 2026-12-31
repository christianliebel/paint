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
 * draws the text into the picture before it asks, also on a picture that
 * has just been saved, as the text is a step once it is drawn, see
 * ExitAction. The browser closes a tab without giving the text that
 * chance, so the text counts as it is. A box whose text was typed and
 * deleted again counts for File > Exit only, which makes it a step first;
 * the browser's own close of the tab, which has nothing to match in
 * Windows 95 Paint, does not count it.
 */
export function hasUnsavedChanges(drawingContext: DrawingContext): boolean {
  const { document, element, selection } = drawingContext;
  return (
    !document.closing &&
    (document.dirty || !!selection?.pixels || !!element?.holdsTypedText)
  );
}

/**
 * Asks whether to save the unsaved changes, if there are any, and saves the
 * picture after Yes. The given function is called right before that save.
 * Rejects if the user cancels the question or the save.
 */
export async function handleUnsavedChanges(
  drawingContext: DrawingContext,
  beforeSave?: () => void,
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
    beforeSave?.();
    await new SaveAction().execute(drawingContext);
  }
}
