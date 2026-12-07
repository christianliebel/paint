import { stampSelection } from '../../helpers/selection';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Shows the picture alone, as large as the screen.
 *
 * Measured in Windows 95 Paint: a selected box that has been moved shows in
 * that view where it lies, and it stays selected.
 */
export class ViewBitmapAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    const { canvas, selection } = drawingContext;
    if (!canvas) {
      return;
    }

    if (!selection?.pixels) {
      await canvas.requestFullscreen();
      return;
    }

    // The moved box is not part of the picture yet, and the canvas of the
    // picture is all that the view shows. So the view shows a copy of the
    // picture that holds the box, for as long as it is open.
    const view = this.createView(drawingContext, canvas);
    try {
      await view.requestFullscreen();
    } catch (error) {
      view.remove();
      throw error;
    }
  }

  /**
   * Returns a copy of the picture with the moved box drawn into it. The copy
   * is part of the page until it is no longer shown as large as the screen.
   */
  private createView(
    drawingContext: DrawingContext,
    canvas: HTMLCanvasElement,
  ): HTMLCanvasElement {
    const { ownerDocument } = canvas;
    const view = ownerDocument.createElement('canvas');
    view.width = canvas.width;
    view.height = canvas.height;
    view.style.imageRendering = 'pixelated';

    const context = view.getContext('2d');
    context?.drawImage(canvas, 0, 0);
    stampSelection({ ...drawingContext, context });

    view.addEventListener('fullscreenchange', () => {
      if (ownerDocument.fullscreenElement !== view) {
        view.remove();
      }
    });
    ownerDocument.body.append(view);
    return view;
  }
}
