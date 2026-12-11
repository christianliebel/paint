import { setMagnifierSize } from '../../helpers/magnifier';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class NormalSizeAction implements MenuAction {
  /**
   * Measured in Windows 95 Paint: the entry is grey while the picture shows
   * in its own size, and its key does nothing then.
   */
  canExecute(drawingContext: DrawingContext): boolean {
    return drawingContext.magnifierSize !== 1;
  }

  execute(drawingContext: DrawingContext): void {
    setMagnifierSize(drawingContext, 1);
    updateContext(drawingContext.element);
  }
}
