import { setMagnifierSize } from '../../helpers/magnifier';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class NormalSizeAction implements MenuAction {
  execute(drawingContext: DrawingContext): void {
    setMagnifierSize(drawingContext, 1);
    updateContext(drawingContext.element);
  }
}
