import { adoptIntoApp } from '../../helpers/active-app';
import { stampSelection } from '../../helpers/selection';
import { getTextEditing } from '../../helpers/text-editing';
import { drawViewFrame, getCentering } from '../../helpers/view-frame';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Shows the picture alone, as large as the screen.
 *
 * Measured in Windows 95 Paint: a selected box that has been moved shows in
 * that view where it lies, and it stays selected. A key that is pressed
 * closes the view and does what it does otherwise: with Ctrl+Z, the view
 * closes and the move is taken back.
 *
 * Measured in Windows 95 Paint (2 of 2): the sides of a polygon that Undo
 * left on the screen show in the view and stay on the screen after it,
 * without becoming part of the picture: they stay through Repeat and Undo
 * afterwards, see History.leavePixels(). Ctrl+Z then closes the view and
 * takes back a step, as here (1 of 1). Seen once, not built: while the
 * view shows them, Esc and F4 do nothing; here they close it, as every
 * key does.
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
    getTextEditing(drawingContext)?.releaseKeys();

    // Measured in Windows 95 Paint: every selection has a frame in the
    // view, see getViewFrame(). Its pixels show where they show on the
    // screen: those of a box that does not show, see Selection.hidden, also
    // an emptied one, do not, and the view shows the picture below; once a
    // command has shown them again, they show. An open box of the Text tool
    // has no frame, and neither its text nor its background shows.
    const showsBox = !!selection?.pixels && !selection.hidden;
    if (!selection) {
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
      drawViewFrame(
        context,
        selection,
        getCentering(canvas, canvas.ownerDocument.defaultView?.screen),
      );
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
   * it, the moved box and the frame, and a function that removes it again.
   * The copy is part of the page until it is no longer shown as large as
   * the screen. It does not follow what happens to the picture, so a key
   * or a press of the pointer closes the view.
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
