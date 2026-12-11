import { evaluateTextToolbarVisibility } from '../../helpers/evaluate-text-toolbar-visibility';
import { updateContext } from '../../helpers/update-context';
import type { MenuAction } from '../../models/menu-action';
import type { DrawingContext } from '../../models/drawing-context';

export class TextToolbarAction implements MenuAction {
  isChecked(drawingContext: DrawingContext): boolean {
    return drawingContext.text.showToolbar ?? false;
  }

  canExecute(drawingContext: DrawingContext): boolean {
    return drawingContext.text.active;
  }

  /**
   * Shows the Fonts window or hides it, for this box and the next ones.
   *
   * Measured in Windows 95 Paint: the window that this shows has the focus,
   * with its font field, and the box's caret goes.
   */
  execute(drawingContext: DrawingContext): void {
    drawingContext.text.showToolbar = !drawingContext.text.showToolbar;
    evaluateTextToolbarVisibility(drawingContext);
    updateContext(drawingContext.element);
    if (drawingContext.view.textToolbar) {
      const root = drawingContext.element?.getRootNode() as ParentNode;
      requestAnimationFrame(() =>
        root?.querySelector<HTMLElement>('paint-dialog-text-toolbar')?.focus(),
      );
    }
  }
}
