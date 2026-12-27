import { adoptIntoApp } from '../../helpers/active-app';
import { stampSelection } from '../../helpers/selection';
import { getTextEditing } from '../../helpers/text-editing';
import { drawViewFrame } from '../../helpers/view-frame';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Returns whether Windows 95 Paint would show the picture in the middle of
 * the screen, see getViewFrame(): when it fits on the screen. Not measured:
 * a picture of the size of the screen or a few pixels smaller.
 */
function isCentered({
  width,
  height,
  ownerDocument,
}: HTMLCanvasElement): boolean {
  const screen = ownerDocument.defaultView?.screen;
  return !!screen && width <= screen.width && height <= screen.height;
}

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

    // Measured in Windows 95 Paint: every box of the Select tool has a
    // frame in the view, see getViewFrame(). Its pixels show where they
    // show on the screen: those of a box that does not show, see
    // Selection.hidden and Selection.emptied, do not, and the view shows the
    // picture below. Not measured: an area of the Free-Form Select tool,
    // which has no frame here; a moved box, which has one here.
    const hasFrame = !!selection && !selection.path;
    const showsBox =
      !!selection?.pixels && !selection.hidden && !selection.emptied;
    if (!selection || (!hasFrame && !showsBox)) {
      await canvas.requestFullscreen();
      return;
    }

    // The moved box and the frame are not part of the picture, and the
    // canvas of the picture is all that the view shows. So the view shows a
    // copy of the picture that holds them, for as long as it is open.
    const { view, discard } = this.createView(canvas, (context) => {
      if (showsBox) {
        stampSelection({ ...drawingContext, context });
      }
      if (hasFrame) {
        drawViewFrame(context, selection, isCentered(canvas));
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
