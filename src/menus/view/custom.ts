import { showDialog } from '../../helpers/dialog';
import { setMagnifierSize } from '../../helpers/magnifier';
import { getTextEditing } from '../../helpers/text-editing';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class CustomAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    const result = await showDialog(
      drawingContext.element,
      'paint-dialog-custom-zoom',
      {
        currentMagnifierSize: drawingContext.magnifierSize,
      },
    );
    if (result?.magnifierSize) {
      setMagnifierSize(drawingContext, result.magnifierSize);
      updateContext(drawingContext.element);
    } else {
      // Measured in Windows 95 Paint: a box for a text that is open when
      // the dialog is cancelled loses the keys until it is clicked.
      getTextEditing(drawingContext)?.releaseKeys();
    }
  }
}
