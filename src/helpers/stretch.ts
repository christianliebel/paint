import type { Point } from '../models/point';
import type { Size } from '../models/size';

/**
 * Returns which column or row of a selected box every column or row of the
 * stretched box shows: for each of the `target` columns (rows) the number of
 * one of the `size` columns (rows) of the box, counted from 0.
 *
 * Measured in Windows 95 Paint, with boxes of 12 to 45 pixels stretched to
 * every size from one pixel to twice their own: every column of the
 * stretched box is a copy of one column of the box, nothing is mixed, and
 * columns and rows are taken independently of each other. The numbers are
 * those of a division that is rounded down, with an offset that differs
 * between columns and rows and between a box that grows and one that
 * shrinks. A box that grows or shrinks by exactly one pixel doubles or
 * loses its last column or row and leaves the others where they are.
 */
export function getStretchSources(
  size: number,
  target: number,
  axis: 'columns' | 'rows',
): number[] {
  const indexes = Array.from({ length: target }, (_, index) => index);
  if (target === size) {
    return indexes;
  }

  if (Math.abs(target - size) === 1) {
    return indexes.map((index) => Math.min(index, size - 1));
  }

  const half = Math.floor(size / 2);
  if (target > size) {
    // A box of a single column has no column before its first one.
    const offset = axis === 'columns' ? Math.max(half - 1, 0) : half;
    return indexes.map((index) => Math.floor((index * size + offset) / target));
  }

  return indexes.map((index) => {
    const value = (index + 1) * size - Math.floor(target / 2);
    const source = Math.floor(value / target);
    // A division without a remainder takes the row before. For columns,
    // only the first column does.
    const takesOneBefore =
      value % target === 0 && (axis === 'rows' || index === 0);
    return takesOneBefore ? source - 1 : source;
  });
}

/**
 * Returns the corners of the path of an area of the Free-Form Select tool
 * after its box was stretched to the given size. The corners are pixels of
 * the picture where the path was drawn; moving the area does not change
 * them.
 *
 * Measured in Windows 95 Paint (266 scenes with triangles, L shapes drawn in
 * several orders, a square with a hole, two squares and a slanted
 * quadrilateral, stretched by every handle, once and in several drags, at
 * several places of the picture): the area keeps its path, and every release of a handle that changes the box
 * multiplies every x of its corners by one factor and every y by another,
 * and rounds them to whole pixels, a half upward. The factor is the new size
 * of the box divided by the size of the box of the path itself, from its
 * smallest to its largest corner and one pixel more on either side, cut to
 * tenths toward one: a larger box rounds it down, a smaller one up. This
 * holds for a side whose size stays as well: the box of the path lags behind
 * the box of the frame after a stretch, so its factor need not be one. So
 * where the path was drawn decides how its corners round, and a stretch in
 * two drags can end with another path than one drag to the same size.
 */
export function stretchFreeFormPath(
  path: Point[],
  { width, height }: Size,
): Point[] {
  const xs = scaleCoordinates(
    path.map(({ x }) => x),
    width,
  );
  const ys = scaleCoordinates(
    path.map(({ y }) => y),
    height,
  );
  return xs.map((x, index) => ({ x, y: ys[index] }));
}

/**
 * Returns the coordinates of the corners of a path along one side, scaled
 * for a box of the given size, see stretchFreeFormPath().
 */
function scaleCoordinates(values: number[], size: number): number[] {
  const ownSize = Math.max(...values) - Math.min(...values) + 3;
  const ratio = (10 * size) / ownSize;
  const tenths = ratio >= 10 ? Math.floor(ratio) : Math.ceil(ratio);
  return values.map((value) => Math.floor((value * tenths + 5) / 10));
}

/**
 * Returns the given pixels stretched to another width and height, see
 * getStretchSources(). The context creates the pixels that are returned.
 */
export function stretchPixels(
  context: CanvasRenderingContext2D,
  pixels: ImageData,
  width: number,
  height: number,
): ImageData {
  const stretched = context.createImageData(width, height);
  // Whole pixels are copied, four bytes at a time.
  stretchValues(toPixels(pixels), pixels.width, toPixels(stretched), width);
  return stretched;
}

/**
 * Returns which pixels of a stretched box are selected, given which pixels
 * of the box of the given width were selected (one value per pixel, row by
 * row). Every pixel of the stretched box is selected if the pixel it shows
 * was, see getStretchSources().
 */
export function stretchMask(
  mask: Uint8Array,
  maskWidth: number,
  width: number,
  height: number,
): Uint8Array {
  const stretched = new Uint8Array(width * height);
  stretchValues(mask, maskWidth, stretched, width);
  return stretched;
}

/**
 * Fills the target, one value per pixel of a box of the given width, with
 * the values of the pixels of the source box that its pixels show.
 */
function stretchValues(
  source: Uint8Array | Uint32Array,
  sourceWidth: number,
  target: Uint8Array | Uint32Array,
  width: number,
): void {
  const height = target.length / width;
  const columns = getStretchSources(sourceWidth, width, 'columns');
  const rows = getStretchSources(source.length / sourceWidth, height, 'rows');
  for (let row = 0; row < height; row++) {
    const sourceRow = rows[row] * sourceWidth;
    for (let column = 0; column < width; column++) {
      target[row * width + column] = source[sourceRow + columns[column]];
    }
  }
}

function toPixels({ data }: ImageData): Uint32Array {
  return new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
}
