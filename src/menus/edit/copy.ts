import type { DrawingContext } from '../../models/drawing-context';
import { getTextEditing } from '../../helpers/text-editing';
import { getBlobFromSelection } from '../../helpers/get-blob-from-selection';
import { getCopiedSelection } from '../../helpers/selection';
import type { MenuAction } from '../../models/menu-action';

export class CopyAction implements MenuAction {
  canExecute(drawingContext: DrawingContext): boolean {
    const editing = getTextEditing(drawingContext);
    if (editing) {
      return editing.hasSelection();
    }

    return 'write' in navigator.clipboard && !!drawingContext.selection;
  }

  async execute(drawingContext: DrawingContext): Promise<void> {
    const editing = getTextEditing(drawingContext);
    if (editing) {
      await editing.copy();
      return;
    }

    const { colors, context } = drawingContext;
    const selection = getCopiedSelection(drawingContext);
    if (context && selection) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': getBlobFromSelection(
            context,
            selection,
            colors.secondary,
          ),
        }),
      ]);
    }
  }
}
