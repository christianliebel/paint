import { SaveAction } from '../menus/file/save';
import type { DrawingContext } from '../models/drawing-context';
import { isDrawing } from './finish-drawing';
import { showMessageBox } from './message-box';

/**
 * Returns whether closing the document would lose something: changes to the
 * picture that have not been saved, or a shape that a tool is still drawing.
 * While the application closes on the user's request, nothing is left to ask
 * about.
 */
export function hasUnsavedChanges(drawingContext: DrawingContext): boolean {
  const { document } = drawingContext;
  return !document.closing && (document.dirty || isDrawing(drawingContext));
}

export async function handleUnsavedChanges(
  drawingContext: DrawingContext,
): Promise<void> {
  if (!hasUnsavedChanges(drawingContext)) {
    return;
  }

  const result = await showMessageBox(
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
