import { adoptIntoApp } from '../../helpers/active-app';
import { drawHiddenBoxViewFrame } from '../../helpers/hidden-box-view-frame';
import { stampSelection } from '../../helpers/selection';
import { getTextEditing } from '../../helpers/text-editing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Shows the picture alone, as large as the screen.
 *
 * Measured in Windows 95 Paint: a selected box that has been moved shows in
 * that view where it lies, and it stays selected. A key that is pressed
 * closes the view and does what it does otherwise: with Ctrl+Z, the view
 * closes and the move is taken back.
 */
export class ViewBitmapAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    const { canvas, selection } = drawingContext;
    if (!canvas) {
      return;
    }

    // Measured in Windows 95 Paint: the view shows the picture without the
    // text of an open box, and the box has lost the keys when the view is
    // left with a key or a click: that key is not typed, and the box takes
    // the keys again only when it is clicked.
    getTextEditing(drawingContext)?.blockKeys();

    // Not measured: a box whose pixels a press with Shift has taken, see
    // Selection.emptied; the view shows the picture without it, as the
    // screen does.
    if (!selection?.pixels || selection.emptied) {
      await canvas.requestFullscreen();
      return;
    }

    // The moved box is not part of the picture yet, and the canvas of the
    // picture is all that the view shows. So the view shows a copy of the
    // picture that holds the box, for as long as it is open. Measured in
    // Windows 95 Paint: a box whose pixels do not show, see
    // Selection.hidden, does not show in the view either, but a frame
    // around it does, see getHiddenBoxViewFrame().
    const { view, discard } = this.createView(canvas, (context) => {
      if (selection.hidden) {
        drawHiddenBoxViewFrame(context, selection);
      } else {
        stampSelection({ ...drawingContext, context });
      }
    });
    try {
      await view.requestFullscreen();
    } catch (error) {
      discard();
      throw error;
    }
  }

  /**
   * Returns a copy of the picture with what the given function draws into
   * it, the moved box, and a function that removes it again. The copy is part of the page until it is
   * no longer shown as large as the screen. It does not follow what happens
   * to the picture, so a key or a press of the pointer closes the view.
   */
  private createView(
    canvas: HTMLCanvasElement,
    drawBox: (context: CanvasRenderingContext2D) => void,
  ): { view: HTMLCanvasElement; discard: () => void } {
    const { ownerDocument } = canvas;
    const view = ownerDocument.createElement('canvas');
    view.width = canvas.width;
    view.height = canvas.height;
    view.style.imageRendering = 'pixelated';

    const context = view.getContext('2d');
    if (context) {
      context.drawImage(canvas, 0, 0);
      drawBox(context);
    }

    let isCloseRequested = false;
    const exit = (): void => {
      ownerDocument.exitFullscreen().catch(() => {
        // The view is not open yet, or it is closed already.
      });
    };
    const close = (event: Event): void => {
      // A key that is held down reports itself again and again, also the
      // one that has opened the view.
      if (!(event as KeyboardEvent).repeat) {
        isCloseRequested = true;
        exit();
      }
    };
    const discard = (): void => {
      ownerDocument.removeEventListener('keydown', close, true);
      ownerDocument.removeEventListener('pointerdown', close, true);
      view.remove();
    };

    ownerDocument.addEventListener('keydown', close, true);
    ownerDocument.addEventListener('pointerdown', close, true);
    view.addEventListener('fullscreenchange', () => {
      if (ownerDocument.fullscreenElement !== view) {
        discard();
      } else if (isCloseRequested) {
        // A key was pressed while the browser was still opening the view.
        // It could not be closed then, and the copy may be out of date.
        exit();
      }
    });
    // A press on it, which closes it, is a press in the application, see
    // Activity.
    adoptIntoApp(view, canvas);
    ownerDocument.body.append(view);
    return { view, discard };
  }
}
