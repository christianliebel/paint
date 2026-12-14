import type { Point } from '../models/point';
import { clearContext } from './clear-context';
import { setSolidFillStyle } from './pattern-fill';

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
 *
 * The four sides are inverted one after the other, so a pixel that two of
 * them cover shows as it is. The top and the bottom side leave out their
 * right corner, which belongs to the right side. The left side begins two
 * rows below the top and ends before the bottom row. In a box of less than
 * three rows it has no rows of its own and covers those before its beginning
 * instead, as many as it lacks. So a drag without height inverts nothing but
 * the pixel below its left end: its top and its bottom side cover each
 * other, and the left side reaches from the row of the drag to the next one,
 * where a dash happened to lie when this was measured at (100, 100).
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

  for (let x = left; x < right; x++) {
    if (isDash(x)) {
      invert(x, top);
      invert(x, bottom);
    }
  }
  for (let y = top; y <= bottom; y++) {
    if (isDash(y)) {
      invert(right, y);
    }
  }
  // The rows of the left side: from the third row to the one before the
  // last, or the rows before the third one that a low box lacks.
  const [first, last] = [top + 2, bottom - 1];
  for (let y = Math.min(first, last + 1); y <= Math.max(last, first - 1); y++) {
    if (isDash(y)) {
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
  // The left side of a box of one row covers the row below it as well.
  const sideHeight = Math.max(height, 2);
  // The picture is read once along each side, not pixel by pixel.
  const sides = [
    { x: left, y: top, width, height: 1 },
    { x: left, y: top + height - 1, width, height: 1 },
    { x: left, y: top, width: 1, height: sideHeight },
    { x: left + width - 1, y: top, width: 1, height: sideHeight },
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
      // Measured in Windows 95 Paint, in black and white: the box of a
      // new selection is dotted in black on white, as in colors. Not
      // measured: pixels that are neither black nor white, as in a file of
      // one bit; they keep the colors they have in colors.
      setSolidFillStyle(
        previewContext,
        `rgb(${255 - red} ${255 - green} ${255 - blue})`,
      );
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
