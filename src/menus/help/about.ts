import { showDialog } from '../../helpers/dialog';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class AboutAction implements MenuAction {
  execute(drawingContext: DrawingContext): void {
    void showDialog(drawingContext.element, 'paint-dialog-about');
  }
}
