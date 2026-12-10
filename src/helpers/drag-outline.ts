import type { Point } from '../models/point';
import { clearContext } from './clear-context';

/**
 * Returns whether a pixel of a side of the outline is dark, by its column on
 * the top and the bottom side and by its row on the left and the right side,
 * counted from the corner of the picture: four in eight pixels are, those
 * from 5 to 8 of every eight.
 */
function isDash(position: number): boolean {
  return (((position + 3) % 8) + 8) % 8 < 4;
}

/**
 * Returns the pixels of the picture that the outline of a box that is being
 * dragged out inverts: the box from the press to the pointer, both included.
 *
 * Measured in Windows 95 Paint with the Text tool, whose outline is the one
 * of the Select tool: the outline lies on the outermost pixels of the box and
 * is dashed, four pixels inverted and four not. The dashes lie still while
 * the box grows: they depend on where a pixel is in the picture, not on where
 * the drag began. The same outline shows whichever way the box is dragged.
 * Each side leaves out some of its corners: the top side its right corner,
 * the right side its lower corner, and the left side both of its upper two
 * pixels and its lower corner. A pixel that two sides share is inverted
 * twice and shows as it is.
 */
export function getDragOutline(start: Point, end: Point): Point[] {
  const left = Math.min(start.x, end.x);
  const right = Math.max(start.x, end.x);
  const top = Math.min(start.y, end.y);
  const bottom = Math.max(start.y, end.y);
  const inverted = new Map<string, Point>();
  const invert = (x: number, y: number): void => {
    const key = `${x},${y}`;
    if (inverted.has(key)) {
      inverted.delete(key);
    } else {
      inverted.set(key, { x, y });
    }
  };

  for (let x = left; x <= right; x++) {
    if (isDash(x) && x < right) {
      invert(x, top);
    }
    if (isDash(x)) {
      invert(x, bottom);
    }
  }
  for (let y = top; y < bottom; y++) {
    if (isDash(y)) {
      invert(right, y);
    }
    if (isDash(y) && y >= top + 2) {
      invert(left, y);
    }
  }

  return [...inverted.values()];
}

/**
 * Shows the outline of a box that is being dragged out, see
 * getDragOutline(), in the preview: each of its pixels takes the inverted
 * color of the pixel of the picture under it. Pixels outside of the picture
 * are left out.
 */
export function drawDragOutline(
  start: Point,
  end: Point,
  context: CanvasRenderingContext2D | null,
  previewContext: CanvasRenderingContext2D | null,
): void {
  if (!context || !previewContext) {
    return;
  }

  clearContext(previewContext);
  const left = Math.min(start.x, end.x);
  const top = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x) + 1;
  const height = Math.abs(end.y - start.y) + 1;
  // The picture is read once along each side, not pixel by pixel.
  const sides = [
    { x: left, y: top, width, height: 1 },
    { x: left, y: top + height - 1, width, height: 1 },
    { x: left, y: top, width: 1, height },
    { x: left + width - 1, y: top, width: 1, height },
  ].map((side) => ({
    ...side,
    data: context.getImageData(side.x, side.y, side.width, side.height).data,
  }));

  for (const point of getDragOutline(start, end)) {
    const side = sides.find(({ x, y, width, height }) =>
      isInside(point, x, y, width, height),
    );
    const { width: pictureWidth, height: pictureHeight } =
      previewContext.canvas;
    if (side && isInside(point, 0, 0, pictureWidth, pictureHeight)) {
      const index = 4 * (point.x - side.x + (point.y - side.y) * side.width);
      const [red, green, blue] = side.data.slice(index, index + 3);
      previewContext.fillStyle = `rgb(${255 - red} ${255 - green} ${255 - blue})`;
      previewContext.fillRect(point.x, point.y, 1, 1);
    }
  }
}

/**
 * Returns whether the point lies in the given box.
 */
function isInside(
  { x, y }: Point,
  left: number,
  top: number,
  width: number,
  height: number,
): boolean {
  return x >= left && y >= top && x < left + width && y < top + height;
}
