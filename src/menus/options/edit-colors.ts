import { showEditColors } from '../../helpers/show-edit-colors';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class EditColorsAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    await showEditColors(drawingContext, 'menu');
  }
}
