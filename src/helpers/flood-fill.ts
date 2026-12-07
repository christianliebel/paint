import type { Rgb } from './color-to-rgb';

/**
 * The pixels of a picture, as getImageData() returns them: four bytes for
 * every pixel, row by row.
 */
interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * Fills the area around the given pixel with a color. The area consists of
 * the pixels that have exactly the color of that pixel and that are reached
 * from it over the sides of pixels: pixels that only touch at a corner do not
 * belong to the same area.
 *
 * Measured in Windows 95 Paint with Fill With Color: a line that runs
 * diagonally encloses an area, and a click on such a line only colors the
 * pixels of the line that lie side by side.
 */
export function floodFill(
  { data, width, height }: Pixels,
  x: number,
  y: number,
  { r, g, b }: Rgb,
): void {
  if (x < 0 || y < 0 || x >= width || y >= height) {
    return;
  }

  // One number for the four bytes of a pixel, whatever their order in memory.
  const pixels = new Uint32Array(data.buffer, data.byteOffset, width * height);
  const [color] = new Uint32Array(new Uint8Array([r, g, b, 255]).buffer);
  const start = y * width + x;
  const target = pixels[start];
  if (target === color) {
    return;
  }

  // The pixels the area still has to be followed from. Each stands for the
  // run of pixels of the area that it lies in.
  const seeds = [start];
  for (let seed = seeds.pop(); seed !== undefined; seed = seeds.pop()) {
    if (pixels[seed] !== target) {
      continue;
    }

    const rowStart = seed - (seed % width);
    const rowEnd = rowStart + width - 1;
    let first = seed;
    while (first > rowStart && pixels[first - 1] === target) {
      first--;
    }
    let last = seed;
    while (last < rowEnd && pixels[last + 1] === target) {
      last++;
    }
    pixels.fill(color, first, last + 1);

    // The runs of the rows above and below that touch this one.
    if (rowStart > 0) {
      seeds.push(...getRuns(pixels, target, first - width, last - width));
    }
    if (rowEnd + 1 < pixels.length) {
      seeds.push(...getRuns(pixels, target, first + width, last + width));
    }
  }
}

/**
 * Returns the first pixel of every run of pixels that have the given color,
 * from the first to the last of the given pixels.
 */
function getRuns(
  pixels: Uint32Array,
  color: number,
  first: number,
  last: number,
): number[] {
  const runs: number[] = [];
  for (let pixel = first; pixel <= last; pixel++) {
    if (
      pixels[pixel] === color &&
      (pixel === first || pixels[pixel - 1] !== color)
    ) {
      runs.push(pixel);
    }
  }
  return runs;
}
