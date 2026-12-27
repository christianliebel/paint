import type { DrawingContext } from '../../models/drawing-context';
import { chooseDrawOpaque } from '../../helpers/selection';
import { updateContext } from '../../helpers/update-context';
import type { MenuAction } from '../../models/menu-action';

export class DrawOpaque implements MenuAction {
  isChecked({ drawOpaque }: DrawingContext): boolean {
    return drawOpaque;
  }

  execute(drawingContext: DrawingContext): void {
    chooseDrawOpaque(drawingContext, !drawingContext.drawOpaque);
    updateContext(drawingContext.element);
  }
}
