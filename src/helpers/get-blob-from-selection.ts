import type { Selection } from '../models/selection';
import { toBlob } from './to-blob';

/**
 * Returns the selected box as an image: the pixels it has taken along if it
 * has been moved, and those of the picture it surrounds otherwise.
 */
export async function getBlobFromSelection(
  context: CanvasRenderingContext2D,
  { x, y, width, height, pixels }: Selection,
): Promise<Blob> {
  const selectionData = pixels ?? context.getImageData(x, y, width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.putImageData(selectionData, 0, 0);
  return toBlob(canvas);
}
