import type { DrawingContext } from '../../models/drawing-context';
import { setBarShown } from '../../helpers/stored-bars';
import { updateContext } from '../../helpers/update-context';
import type { MenuAction } from '../../models/menu-action';

export class ToolBoxAction implements MenuAction {
  isChecked({ view: { toolBox } }: DrawingContext): boolean {
    return toolBox;
  }

  execute(drawingContext: DrawingContext): void {
    setBarShown(drawingContext, 'toolBox', !drawingContext.view.toolBox);
    updateContext(drawingContext.element);
  }
}
