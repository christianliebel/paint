import type { Selection } from '../models/selection';
import { colorToRgb } from './color-to-rgb';
import { toBlob } from './to-blob';

/**
 * Returns the selected box as an image: the pixels it has taken along if it
 * has been moved, and those of the picture it surrounds otherwise.
 *
 * Measured in Windows 95 Paint: of an area of the Free-Form Select tool, the
 * clipboard holds the whole box of the frame. Its pixels that are not
 * selected have the secondary color: that of the moment of the copy, here
 * the given background color, if the area lies in the picture, and that of
 * the moment it was lifted if it floats (lifted with white and copied with
 * red, they are white), which its pixels hold already. Pasted again, the
 * image is a box like any other, and the transparent option leaves that
 * color out. Of a stretched area, the clipboard holds the stretched box,
 * also where the area itself is not drawn, see stretchSelection(). The box
 * of a right click of that tool takes the pixels of its own list from the
 * picture, see Selection.copyMask.
 */
export async function getBlobFromSelection(
  context: CanvasRenderingContext2D,
  { x, y, width, height, pixels, mask, copyMask }: Selection,
  background: string,
): Promise<Blob> {
  const selectionData = pixels ?? context.getImageData(x, y, width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const target = canvas.getContext('2d');
  const image = target?.createImageData(width, height);
  if (target && image) {
    image.data.set(selectionData.data);
    const copied = copyMask ?? mask;
    if (copied && !pixels) {
      const { r, g, b } = colorToRgb(background);
      copied.forEach((isSelected, index) => {
        if (!isSelected) {
          image.data.set([r, g, b, 255], 4 * index);
        }
      });
    }
    target.putImageData(image, 0, 0);
  }
  return toBlob(canvas);
}
