import type { DrawingContext } from '../../models/drawing-context';
import { getBlobFromSelection } from '../../helpers/get-blob-from-selection';
import { getCopiedSelection } from '../../helpers/selection';
import { fileSave } from 'browser-fs-access';
import type { MenuAction } from '../../models/menu-action';

export class CopyToAction implements MenuAction {
  canExecute({ selection }: DrawingContext): boolean {
    return !!selection;
  }

  async execute(drawingContext: DrawingContext): Promise<void> {
    const { colors, context } = drawingContext;
    const selection = getCopiedSelection(drawingContext);
    if (context && selection) {
      const blob = await getBlobFromSelection(
        context,
        selection,
        colors.secondary,
      );
      await fileSave(blob);
    }
  }
}
