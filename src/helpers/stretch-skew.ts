import type { Rgb } from './color-to-rgb';
import type { Box } from '../models/selection';

/**
 * What the Stretch and Skew dialog asks for: a stretch in one direction and
 * a skew in one direction.
 */
export interface StretchSkew {
  stretchHorizontal: boolean;
  percent: number;
  skewHorizontal: boolean;
  degrees: number;
}

/**
 * Returns the size of a side of the given number of pixels stretched by the
 * given percentage.
 *
 * Measured in Windows 95 Paint, with pictures of 30, 31, 40 and 20 pixels:
 * the change of the size, size * (percent - 100) / 100, is rounded towards
 * 0. So a picture that gets smaller is rounded up, one that gets larger is
 * rounded down: 30 pixels at 51 % give 16, at 1 % give 1, at 103 % stay 30
 * and at 133 % give 39.
 */
export function getStretchedSize(size: number, percent: number): number {
  return size + Math.trunc((size * (percent - 100)) / 100);
}

/**
 * Returns by how many pixels a picture gets wider when it is skewed
 * horizontally, or higher when it is skewed vertically: its height (width)
 * times the tangent of the angle, rounded to the nearest pixel.
 *
 * Measured in Windows 95 Paint, with pictures of 30 by 20, 20 by 30 and 41 by
 * 13 pixels skewed by 1 to 70 degrees: 30 by 20 skewed horizontally by 10
 * degrees gives 34 by 20, vertically by 10 degrees 30 by 25.
 */
export function getSkewGrowth(length: number, degrees: number): number {
  return Math.round(length * tan(degrees));
}

/**
 * Returns how far every row of a picture of the given height is shifted to
 * the right when the picture is skewed horizontally, or every column of a
 * picture of the given width is shifted down when it is skewed vertically.
 *
 * Measured in Windows 95 Paint (see getSkewGrowth()): the last row stays
 * where it is, and every row above it is shifted by tan(angle) more than the
 * one below it, rounded to the nearest pixel: (height - 1 - row) * tan. The
 * columns are shifted by (width + 1 - column) * tan, so even the last column
 * moves at larger angles, and the first ones may be shifted further than the
 * picture grows; what is shifted beyond the bottom is cut off.
 */
export function getSkewOffsets(
  length: number,
  degrees: number,
  horizontal: boolean,
): number[] {
  const base = horizontal ? length - 1 : length + 1;
  return Array.from({ length }, (_, index) =>
    Math.round((base - index) * tan(degrees)),
  );
}

/**
 * Returns the given pixels skewed by the given angle, see getSkewGrowth()
 * and getSkewOffsets(). Where no row (column) lies, the pixels get the given
 * color, or the color given for each pixel of the skewed pixels. The context
 * creates the pixels that are returned.
 *
 * Measured in Windows 95 Paint, in black and white: the new parts of a
 * skewed picture have the pattern of the secondary color from the
 * picture's upper left corner, those of a skewed selection from the upper
 * left corner of its skewed box (its own pixels count from there); the
 * pixels of the picture are moved as they are.
 */
export function skewPixels(
  context: CanvasRenderingContext2D,
  pixels: ImageData,
  horizontal: boolean,
  degrees: number,
  background: Rgb | ((x: number, y: number) => Rgb),
): ImageData {
  const { width, height } = getSkewedSize(pixels, horizontal, degrees);
  const skewed = context.createImageData(width, height);
  const target = toPixels(skewed);
  fillBackground(target, width, background);
  skewValues(
    toPixels(pixels),
    pixels.width,
    target,
    width,
    horizontal,
    degrees,
  );
  return skewed;
}

/**
 * Returns which pixels of a skewed box are selected, given which pixels of
 * the box of the given size were selected (one value per pixel, row by
 * row).
 *
 * Measured in Windows 95 Paint: the pixels of the box of an area of the
 * Free-Form Select tool are skewed, but the area is not. It is drawn where
 * it was, counted from the upper left corner of the box, which gets wider
 * (higher): it shows what the skew has moved there, also pixels that were
 * not selected and the secondary color of the wedges.
 */
export function skewMask(
  mask: Uint8Array,
  size: { width: number; height: number },
  horizontal: boolean,
  degrees: number,
): Uint8Array {
  const { width, height } = getSkewedSize(size, horizontal, degrees);
  const skewed = new Uint8Array(width * height);
  for (let row = 0; row < size.height; row++) {
    const start = row * size.width;
    skewed.set(mask.subarray(start, start + size.width), row * width);
  }
  return skewed;
}

/**
 * Returns the size of a box of the given size when it is skewed.
 */
export function getSkewedSize(
  { width, height }: { width: number; height: number },
  horizontal: boolean,
  degrees: number,
): { width: number; height: number } {
  const growth = getSkewGrowth(horizontal ? height : width, degrees);
  return horizontal
    ? { width: width + growth, height }
    : { width, height: height + growth };
}

/**
 * Puts every value of the source, one per pixel of a box of the given
 * width, where the skew moves it in the target, a box of the given width.
 * What is moved beyond the last row of the target is cut off.
 */
function skewValues(
  source: Uint8Array | Uint32Array,
  sourceWidth: number,
  target: Uint8Array | Uint32Array,
  width: number,
  horizontal: boolean,
  degrees: number,
): void {
  const sourceHeight = source.length / sourceWidth;
  const height = target.length / width;
  const offsets = getSkewOffsets(
    horizontal ? sourceHeight : sourceWidth,
    degrees,
    horizontal,
  );
  for (let y = 0; y < sourceHeight; y++) {
    for (let x = 0; x < sourceWidth; x++) {
      const column = horizontal ? x + offsets[y] : x;
      const row = horizontal ? y : y + offsets[x];
      if (row < height) {
        target[row * width + column] = source[y * sourceWidth + x];
      }
    }
  }
}

/**
 * Returns where a selected box of the given size lies after it has been
 * skewed to the given size.
 *
 * Measured in Windows 95 Paint: the skewed box keeps its middle. Each side
 * moves by half of what the size changes by, rounded towards 0: a box of 30
 * by 30 pixels at (100, 100) skewed by 30 degrees is 47 by 30 pixels at
 * (92, 100) horizontally and 30 by 47 at (100, 92) vertically.
 */
export function getSkewedBox(box: Box, width: number, height: number): Box {
  return {
    x: box.x + Math.trunc((box.width - width) / 2),
    y: box.y + Math.trunc((box.height - height) / 2),
    width,
    height,
  };
}

/**
 * Fills pixels, four bytes each in the order of the memory, with a color or
 * with the color given for each of them.
 */
function fillBackground(
  target: Uint32Array,
  width: number,
  background: Rgb | ((x: number, y: number) => Rgb),
): void {
  const toValue = ({ r, g, b }: Rgb) =>
    new Uint32Array(new Uint8Array([r, g, b, 255]).buffer)[0];
  if (typeof background !== 'function') {
    target.fill(toValue(background));
    return;
  }
  for (let index = 0; index < target.length; index++) {
    target[index] = toValue(
      background(index % width, Math.floor(index / width)),
    );
  }
}

function toPixels({ data }: ImageData): Uint32Array {
  return new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
}

function tan(degrees: number): number {
  return Math.tan((degrees * Math.PI) / 180);
}
