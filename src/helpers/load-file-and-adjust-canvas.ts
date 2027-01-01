import type { DrawingContext } from '../models/drawing-context';
import { BITMAP_HEADER_LENGTH, isBlackAndWhiteBitmap } from './bitmap-file';
import { isSupportedCanvasSize, showCanvasSizeError } from './canvas-size';
import { PNG_SIZE_HEADER_LENGTH, readPngSize } from './png-size';
import { getNewPictureSize } from './stored-canvas-size';
import { ICON_HEADER_LENGTH, isIconOrCursorFile } from './icon-file';
import { readImageFile, refuseImageFile } from './unreadable-file';

/**
 * Reads the image of the file and replaces the picture by it. The given
 * function is called when the image has been read, right before it takes the
 * place of the picture: whatever is still to be done with the picture as it
 * was has to be done then. Returns whether the file is a bitmap of one bit,
 * see isBlackAndWhiteBitmap(). A file that is not an image is reported to
 * the user and rejected; the last function is called right before the
 * message shows, see readImageFile(). The last argument tells whether an
 * icon file or a cursor file is rejected in the same way, see
 * isIconOrCursorFile(), although the browser could decode it.
 *
 * A file of no bytes reads as a white picture of the size of a new one, see
 * getNewPictureSize(). Measured in Windows 95 Paint: File > Open of a file
 * of 0 bytes shows no message and gives a new white picture of the
 * remembered size, named after the file, also over a picture opened from a
 * file (3 readings, and 1 older one). With unsaved changes the question to
 * save comes first, as for any file (2 of 2). Not measured: File > Save
 * afterwards (here a file with the name of a PNG file keeps its handle and
 * Save writes into it, any other goes to Save As). Not followed: twice
 * Windows 95 Paint counted such a picture as changed afterwards, for no
 * reason that could be found; here it counts as unchanged.
 */
export async function loadFileAndAdjustCanvas(
  file: File,
  { canvas, previewCanvas, context, element }: DrawingContext,
  onBeforeAdjust?: () => void,
  onUnreadable?: () => void,
  refusesIconsAndCursors = false,
): Promise<boolean> {
  if (file.size === 0) {
    const { width, height } = getNewPictureSize();
    adjustCanvas(
      { canvas, previewCanvas, context },
      width,
      height,
      onBeforeAdjust,
    );
    return false;
  }

  // A PNG file declares its size in the header. Checking it first rejects an
  // oversized image without decoding it, and also when the browser refuses to
  // decode an image of that size.
  const header = new Uint8Array(
    await file
      .slice(
        0,
        Math.max(
          PNG_SIZE_HEADER_LENGTH,
          BITMAP_HEADER_LENGTH,
          ICON_HEADER_LENGTH,
        ),
      )
      .arrayBuffer(),
  );
  if (refusesIconsAndCursors && isIconOrCursorFile(header)) {
    await refuseImageFile(file, element, onUnreadable);
  }
  const declaredSize = readPngSize(header.subarray(0, PNG_SIZE_HEADER_LENGTH));
  if (
    declaredSize &&
    !isSupportedCanvasSize(declaredSize.width, declaredSize.height)
  ) {
    await rejectCanvasSize(element);
  }

  const image = await readImageFile(file, element, onUnreadable);
  if (!isSupportedCanvasSize(image.width, image.height)) {
    if ('close' in image) {
      image.close();
    }

    await rejectCanvasSize(element);
  }

  const { width, height } = image;
  if (
    adjustCanvas(
      { canvas, previewCanvas, context },
      width,
      height,
      onBeforeAdjust,
    )
  ) {
    context?.drawImage(image, 0, 0);
  }
  return isBlackAndWhiteBitmap(header);
}

/**
 * Makes the picture a white one of the given size, after calling the given
 * function. Returns whether there is a picture.
 */
function adjustCanvas(
  {
    canvas,
    previewCanvas,
    context,
  }: Pick<DrawingContext, 'canvas' | 'previewCanvas' | 'context'>,
  width: number,
  height: number,
  onBeforeAdjust?: () => void,
): boolean {
  if (!canvas || !previewCanvas || !context) {
    return false;
  }
  onBeforeAdjust?.();
  canvas.width = previewCanvas.width = width;
  canvas.height = previewCanvas.height = height;
  context.fillStyle = 'white';
  context.fillRect(0, 0, width, height);
  return true;
}

async function rejectCanvasSize(owner: Node | null): Promise<never> {
  await showCanvasSizeError(owner);
  throw new Error('The image exceeds the supported bitmap size.');
}
