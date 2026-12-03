import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class PenPressureAction implements MenuAction {
  isChecked({ penPressureEnabled }: DrawingContext): boolean {
    return penPressureEnabled;
  }

  execute(drawingContext: DrawingContext): void {
    drawingContext.penPressureEnabled = !drawingContext.penPressureEnabled;
    updateContext(drawingContext.element);
  }
}
