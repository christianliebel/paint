import {
  isThumbnailShown,
  setThumbnailShown,
} from '../../helpers/show-thumbnail';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Shows the thumbnail window or hides it: the picture in its own size,
 * beginning where the enlarged picture begins.
 *
 * Measured in Windows 95 Paint: the entry has no key. It is grey while the
 * picture shows in its own size and can be chosen at 200 %, 400 %, 600 % and
 * 800 %; it is checked while the thumbnail is turned on, also grey at
 * 100 % at a first start, where it is on, see getStoredThumbnailShown().
 * The window that this shows does not become the active one.
 */
export class ShowThumbnailAction implements MenuAction {
  canExecute({ magnifierSize }: DrawingContext): boolean {
    return magnifierSize !== 1;
  }

  isChecked({ view }: DrawingContext): boolean {
    return view.thumbnail;
  }

  execute(drawingContext: DrawingContext): void {
    setThumbnailShown(drawingContext, !isThumbnailShown(drawingContext));
    updateContext(drawingContext.element);
  }
}
