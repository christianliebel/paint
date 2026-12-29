import { finishDrawing } from '../../helpers/finish-drawing';
import { hideCopy } from '../../helpers/selection';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class InvertColorsAction implements MenuAction {
  execute(drawingContext: DrawingContext): void {
    const { selection } = drawingContext;
    // The command works on the selected box if there is one, and the box
    // stays selected. Otherwise the tool first finishes what it is drawing.
    if (!selection) {
      finishDrawing(drawingContext);
    }

    if (selection?.pixels) {
      // A box that has been moved carries its pixels along. They are not
      // part of the picture, so there is no step to record yet.
      // Measured in Windows 95 Paint: a box whose pixels are hidden shows
      // them inverted, see SelectTool.onDragCancel().
      selection.hidden = undefined;
      // Not measured: the command after the trail of an emptied box, which
      // forgets the hole kept, see keepStaleHole().
      selection.staleHole = undefined;
      // Measured in Windows 95 Paint at True Color: a stretched box with
      // the transparent option, and a stretched area with either option,
      // draw every inverted pixel, also the light ones, see
      // stretchSelection(); read once each. Not measured: a picture in
      // black and white, which keeps its own rule here: a stretched area
      // goes on leaving out white, also where black was inverted.
      if (selection.leftOutLight?.light) {
        selection.leftOutLight = undefined;
      }
      const { data } = selection.pixels;
      for (let index = 0; index < data.length; index++) {
        // Every fourth value is how opaque the pixel is.
        if (index % 4 !== 3) {
          data[index] = 255 - data[index];
        }
      }
      updateContext(drawingContext.element);
      return;
    }

    const { canvas, context, history } = drawingContext;
    if (context && canvas) {
      const previousCompositeOperation = context.globalCompositeOperation;
      context.globalCompositeOperation = 'difference';
      context.fillStyle = 'white';

      if (selection) {
        // A copy that Ctrl leaves takes these pixels back where it lies,
        // see Selection.before.
        const { x, y, width, height } = selection;
        selection.before = {
          x,
          y,
          pixels: context.getImageData(x, y, width, height),
        };
        // The box keeps its own copy, see showCopy(), and the inversion
        // changes the picture, not what shows, see hideCopy().
        hideCopy(drawingContext);
        selection.copy ??= selection.before;
        // Measured in Windows 95 Paint: of an area of the Free-Form Select
        // tool that has not been moved, the whole box of the frame is
        // inverted, also its pixels that are not selected. Once the area
        // has been moved, the pixels it carries along are inverted, see
        // above. Its pixels that are not selected, which hold the secondary
        // color since the lift, are inverted along: a copy of the area
        // pasted afterwards shows them inverted (2 of 2).
        context.fillRect(
          selection.x,
          selection.y,
          selection.width,
          selection.height,
        );
      } else {
        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      context.globalCompositeOperation = previousCompositeOperation;

      history?.commit();
    }
  }
}
