import { setMagnifierSize } from '../../helpers/magnifier';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class LargeSizeAction implements MenuAction {
  /**
   * Measured in Windows 95 Paint: the entry is grey while the picture is
   * enlarged to 400 %, the size it gives, and its key does nothing then. It
   * can be chosen at every other size, also from 600 % and 800 %.
   */
  canExecute(drawingContext: DrawingContext): boolean {
    return drawingContext.magnifierSize !== 4;
  }

  execute(drawingContext: DrawingContext): void {
    setMagnifierSize(drawingContext, 4);
    updateContext(drawingContext.element);
  }
}
