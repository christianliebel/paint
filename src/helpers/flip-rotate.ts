import type { FlipRotateResult } from '../elements/dialogs/flip-and-rotate';
import type { Point } from '../models/point';
import type { Box, Selection } from '../models/selection';
import type { Size } from '../models/size';

/**
 * What Image > Flip/Rotate does to the pixels of a box.
 *
 * Measured in Windows 95 Paint, with w and h the size before and (x, y) a
 * pixel afterwards: Flip horizontal takes the pixel (w - 1 - x, y), Flip
 * vertical (x, h - 1 - y), 180 degrees (w - 1 - x, h - 1 - y). 90 degrees
 * turn clockwise, the box becomes h by w and takes (y, h - 1 - x); 270
 * degrees turn the other way and take (w - 1 - y, x). No pixel is lost or
 * doubled, also at odd sizes.
 */

/**
 * Returns whether the command turns the box by a quarter, so that its
 * width and height change places.
 */
export function turnsByQuarter(result: FlipRotateResult): boolean {
  return result.action === 'rotate' && result.param !== 180;
}

/**
 * Returns the given pixels flipped or rotated. The context creates the
 * pixels that are returned.
 */
export function flipRotatePixels(
  context: CanvasRenderingContext2D,
  pixels: ImageData,
  result: FlipRotateResult,
): ImageData {
  const size = getChangedSize(pixels, result);
  const changed = context.createImageData(size.width, size.height);
  // Whole pixels are copied, four bytes at a time.
  flipRotateValues(toWords(pixels.data), pixels, result, toWords(changed.data));
  return changed;
}

/**
 * Returns which pixels of the flipped or rotated box are selected, from
 * which pixels of the box of the given size are, see Selection.mask.
 */
export function flipRotateMask(
  mask: Uint8Array,
  box: Box,
  result: FlipRotateResult,
): Uint8Array {
  const changed = new Uint8Array(mask.length);
  flipRotateValues(mask, box, result, changed);
  return changed;
}

/**
 * Returns the box of an area of the Free-Form Select tool cut at the edges
 * of a picture of the given size, with the selected pixels in it. The box
 * of a path along an edge reaches a pixel beyond the picture.
 *
 * Measured in Windows 95 Paint: the frame of such an area shows the cut
 * box, and the commands of Image > Flip/Rotate change that box: read at all
 * four edges for the flips and 180 degrees, and at the left and the upper
 * edge for 90 and 270 degrees. At the right and the lower edge, 90 and
 * 270 degrees turn the cut box in the same way (90 degrees 2 of 2, 270
 * degrees one reading at each edge).
 */
export function getCutArea(
  area: Selection,
  { width, height }: Size,
): Pick<Selection, 'x' | 'y' | 'width' | 'height' | 'mask'> {
  const x = Math.max(0, area.x);
  const y = Math.max(0, area.y);
  const cut = {
    x,
    y,
    width: Math.min(width, area.x + area.width) - x,
    height: Math.min(height, area.y + area.height) - y,
  };
  const { mask } = area;
  if (!mask) {
    return cut;
  }

  const cutMask = new Uint8Array(cut.width * cut.height);
  for (let row = 0; row < cut.height; row++) {
    const start = (row + y - area.y) * area.width + x - area.x;
    cutMask.set(mask.subarray(start, start + cut.width), row * cut.width);
  }
  return { ...cut, mask: cutMask };
}

/**
 * Returns which pixels of the box of an area of the Free-Form Select tool
 * are selected after a quarter turn, from the mask of the box of the given
 * size before it.
 *
 * Measured in Windows 95 Paint: the mask is not turned with the pixels. At
 * 90 degrees the pixel (x, y) of the new box is selected if (x, y) was
 * selected; at 270 degrees if (w - 1 - x, h - 1 - y) was, with w by h the
 * size of the NEW box. What lies outside of the new box is lost. So a
 * triangle in the upper right half of its box stays there at 90 degrees,
 * and becomes the lower left half at 270 degrees. Also read after a move.
 */
export function getTurnedAreaMask(
  mask: Uint8Array,
  { width, height }: Size,
  result: FlipRotateResult,
): Uint8Array {
  const turned = getChangedSize({ width, height }, result);
  const changed = new Uint8Array(turned.width * turned.height);
  changed.forEach((_value, index) => {
    let x = index % turned.width;
    let y = Math.floor(index / turned.width);
    if (result.action === 'rotate' && result.param === 270) {
      x = turned.width - 1 - x;
      y = turned.height - 1 - y;
    }
    changed[index] = x < width && y < height ? mask[y * width + x] : 0;
  });
  return changed;
}

/**
 * Returns the corners of the path of an area of the Free-Form Select tool
 * flipped or rotated like the pixels of its box: they keep the corner of
 * the box they surround.
 */
export function flipRotatePath(
  path: Point[],
  result: FlipRotateResult,
): Point[] {
  const xs = path.map(({ x }) => x);
  const ys = path.map(({ y }) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const size = {
    width: Math.max(...xs) - left + 1,
    height: Math.max(...ys) - top + 1,
  };
  // Each corner goes to the place whose source it is: the source of a
  // place of the changed box under the command that takes this one back.
  const getTarget = getSourceOf(
    getInverse(result),
    getChangedSize(size, result),
  );
  return path.map(({ x, y }) => {
    const target = getTarget(x - left, y - top);
    return { x: left + target.x, y: top + target.y };
  });
}

/**
 * Returns where the box lies after the command.
 *
 * Measured in Windows 95 Paint: flips and 180 degrees keep the box where it
 * is. 90 and 270 degrees turn it around its middle: with (cx, cy) = (left +
 * floor(w / 2), top + floor(h / 2)), the box of h by w has its upper left
 * corner at (cx - floor(h / 2), cy - floor(w / 2)). So 60 by 20 pixels at
 * (100, 100) become 20 by 60 at (120, 80), and 21 by 60 become 60 by 21 at
 * (80, 120).
 */
export function getFlipRotatedBox(box: Box, result: FlipRotateResult): Box {
  if (!turnsByQuarter(result)) {
    return { ...box };
  }

  const { x, y, width, height } = box;
  const centerX = x + Math.floor(width / 2);
  const centerY = y + Math.floor(height / 2);
  return {
    x: centerX - Math.floor(height / 2),
    y: centerY - Math.floor(width / 2),
    width: height,
    height: width,
  };
}

/**
 * Writes the values of a box of the given size, one per pixel, row by row,
 * flipped or rotated into the target.
 */
function flipRotateValues(
  values: Uint8Array | Uint32Array,
  size: Size,
  result: FlipRotateResult,
  target: Uint8Array | Uint32Array,
): void {
  const targetWidth = getChangedSize(size, result).width;
  const getSource = getSourceOf(result, size);
  for (let index = 0; index < target.length; index++) {
    const source = getSource(
      index % targetWidth,
      Math.floor(index / targetWidth),
    );
    target[index] = values[source.y * size.width + source.x];
  }
}

/**
 * Returns the function that gives the pixel of a box of the given size
 * that the pixel (x, y) of the flipped or rotated box comes from.
 */
function getSourceOf(
  result: FlipRotateResult,
  { width, height }: Size,
): (x: number, y: number) => Point {
  if (result.action === 'flip') {
    return result.param === 'horizontal'
      ? (x, y) => ({ x: width - 1 - x, y })
      : (x, y) => ({ x, y: height - 1 - y });
  }
  if (result.param === 90) {
    return (x, y) => ({ x: y, y: height - 1 - x });
  }
  if (result.param === 180) {
    return (x, y) => ({ x: width - 1 - x, y: height - 1 - y });
  }
  return (x, y) => ({ x: width - 1 - y, y: x });
}

/**
 * Returns the size of a box of the given size after the command.
 */
function getChangedSize(
  { width, height }: Size,
  result: FlipRotateResult,
): Size {
  return turnsByQuarter(result)
    ? { width: height, height: width }
    : { width, height };
}

/**
 * Returns the command that takes back the given one: a quarter turn the
 * other way, or the same command.
 */
function getInverse(result: FlipRotateResult): FlipRotateResult {
  if (!turnsByQuarter(result)) {
    return result;
  }
  return { action: 'rotate', param: result.param === 90 ? 270 : 90 };
}

function toWords(data: Uint8ClampedArray): Uint32Array {
  return new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
}
