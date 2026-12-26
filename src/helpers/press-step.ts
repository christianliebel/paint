import type { DrawingContext } from '../models/drawing-context';

/**
 * Returns what the release of a press of a drawing tool at the given pixel
 * records, see Tool.onPointerUp(): a step, whatever the picture shows.
 *
 * Measured in Windows 95 Paint: Paint compares no pixels, and every
 * completed press of a drawing tool that begins in the picture is a step,
 * also one that changes no pixel. A press that begins outside of the
 * picture never reaches the tool. Not measured: a press that is released
 * outside of the picture, which is a step here only if it has changed the
 * picture.
 */
export function getPressStep(
  x: number,
  y: number,
  { canvas }: DrawingContext,
): true | undefined {
  const isInPicture =
    !!canvas && x >= 0 && y >= 0 && x < canvas.width && y < canvas.height;
  return isInPicture || undefined;
}
