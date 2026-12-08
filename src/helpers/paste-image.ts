import type { DrawingContext } from '../models/drawing-context';
import { isSupportedCanvasSize, showCanvasSizeError } from './canvas-size';
import { chooseSelectTool } from './choose-select-tool';
import { clearCanvas } from './clear-canvas';
import { getCurrentContext } from './current-context';
import { finishDrawing } from './finish-drawing';
import { getImagePixels } from './get-image-pixels';
import { getScrollPosition } from './get-scroll-position';
import { showMessageBox } from './message-box';
import { updateContext } from './update-context';

/**
 * Pastes an image, from the clipboard or from a file.
 *
 * Measured in Windows 95 Paint: the image becomes a selected box that floats
 * above the picture, as if it had been selected and lifted off it, and the
 * Select tool is taken, whatever tool was chosen. A box that floats already
 * becomes part of the picture first. From there on the pasted box is like
 * any other: it can be moved, it leaves no hole, and it becomes part of the
 * picture where it lies once it is let go. That is one step for Undo. As
 * long as the box floats, Undo takes the paste back and nothing else.
 *
 * The box appears where the first pixel of a picture lies that is not
 * scrolled, three pixels of the screen inside of the corner of the area. So
 * its first pixel is as many pixels into the picture as the picture is
 * scrolled, at every size the picture is shown in.
 *
 * An image that is larger than the picture asks whether the picture is to
 * be enlarged. With Yes, the larger picture is a step of its own, which is
 * recorded before the image is pasted: Undo takes back the paste and leaves
 * the picture enlarged, and Undo once more makes it smaller again. With No,
 * the whole image floats, and what lies outside of the picture is lost when
 * the box is let go. The tool changes after the question is answered.
 *
 * An image may be transparent here, which Windows 95 does not know: the box
 * is white there. An image that is larger than a picture can be is not
 * pasted, since its pixels alone may take more memory than there is.
 *
 * A text that is being typed becomes part of the picture before the image
 * is pasted, as a step of its own that comes before the larger picture.
 */
export async function pasteImage(
  image: HTMLImageElement | ImageBitmap,
  drawingContext: DrawingContext,
): Promise<void> {
  const { canvas, context, previewCanvas } = drawingContext;
  if (!canvas || !context || !previewCanvas) {
    return;
  }

  // A shape that is still being drawn, like an open polygon, becomes part of
  // the picture before the image is pasted. So does a box that floats.
  finishDrawing(drawingContext);

  // The pixels of the image are read into memory, however little of them
  // the picture is going to keep.
  if (!isSupportedCanvasSize(image.width, image.height)) {
    await showCanvasSizeError();
    return;
  }

  const pixels = getImagePixels(image, drawingContext);
  if (!pixels) {
    return;
  }

  // Asking may take a while, and every change replaces the drawing context
  // by a copy: afterwards, the one of that moment counts.
  let current = drawingContext;
  let enlarged: { width: number; height: number } | undefined;
  if (image.width > canvas.width || image.height > canvas.height) {
    // TODO: Windows flag in title bar
    const result = await showMessageBox(
      'The image in the clipboard is larger than the bitmap.\nWould you like the bitmap enlarged?',
      'question',
      'Paint',
      'yes-no-cancel',
    );

    // Closing the prompt via its title bar yields no result. As in Windows 95,
    // this cancels the paste, like the Cancel button.
    if (result !== 'yes' && result !== 'no') {
      return;
    }

    current = getCurrentContext(drawingContext);
    if (result === 'yes') {
      enlarged = {
        width: Math.max(image.width, canvas.width),
        height: Math.max(image.height, canvas.height),
      };
      if (!isSupportedCanvasSize(enlarged.width, enlarged.height)) {
        await showCanvasSizeError();
        return;
      }
    }
  }

  // The text is a step that comes before the larger picture.
  current.element?.endText?.();
  if (enlarged) {
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

    canvas.width = previewCanvas.width = enlarged.width;
    canvas.height = previewCanvas.height = enlarged.height;

    clearCanvas(current, false);
    context.putImageData(imageData, 0, 0);
    // The larger picture is a step of its own.
    current.history?.commit();
  }

  chooseSelectTool(current);
  current.selection = {
    ...getScrollPosition(current),
    width: image.width,
    height: image.height,
    pixels,
  };
  updateContext(current.element);
}
