import { colorToRgb } from '../helpers/color-to-rgb';

/**
 * The colors of the pictures in the specs, by their symbol.
 */
export const palette: Record<string, string> = {
  '.': '#ffffff',
  '#': '#000000',
  r: '#ff0000',
  g: '#00ff00',
  b: '#0000ff',
  y: '#ffff00',
  s: '#c0c0c0',
  // Greys and others on both sides of the rule of light colors, see
  // becomesWhite(): red + 2 green + blue is 500, 504, 507, 508, 510, 520
  // and 800, then 220 and 500 for two inverted ones, grey 808080, and the
  // inverted ones of the first three; the darker colors of the color box
  // and their inverted ones.
  a: '#649664',
  c: '#7e7e7e',
  p: '#ff00fc',
  e: '#7f7f7f',
  m: '#ff00ff',
  h: '#828282',
  l: '#c8c8c8',
  d: '#373737',
  n: '#7d7d7d',
  k: '#808080',
  v: '#9b699b',
  u: '#818181',
  w: '#00ff03',
  f: '#000080',
  i: '#008080',
  j: '#800080',
  o: '#808000',
  q: '#008000',
  t: '#800000',
  x: '#7fffff',
  z: '#7f7fff',
  F: '#ff7fff',
  Y: '#ffff7f',
  R: '#ff7f7f',
  G: '#7fff7f',
};

/**
 * The part of a picture that getImageData() returns.
 */
interface PictureData {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * Stands in for a canvas and its 2D context whose pixels can be read and
 * written, as the tools need it that look at the picture. Its rows hold a
 * symbol of the palette for every pixel, or a blank for a pixel that
 * nothing has been painted on, as on a canvas that lies above the picture.
 */
export class Picture {
  fillStyle = '';
  /**
   * How a fill meets the picture: "difference" with white inverts it, as
   * Image > Invert Colors does; any other value paints over it.
   */
  globalCompositeOperation = 'source-over';
  /**
   * How many pixels have been read from the picture so far.
   */
  pixelsRead = 0;
  private size: { width: number; height: number };
  private data: Uint8ClampedArray;

  constructor(rows: string[]) {
    this.size = { width: rows[0].length, height: rows.length };
    this.data = new Uint8ClampedArray(4 * this.width * this.height);
    rows.forEach((row, y) => {
      [...row].forEach((symbol, x) => {
        if (symbol !== ' ') {
          this.setPixel(x, y, palette[symbol]);
        }
      });
    });
  }

  get width(): number {
    return this.size.width;
  }

  /**
   * Gives the picture another width, see resize().
   */
  set width(width: number) {
    this.resize(width, this.height);
  }

  get height(): number {
    return this.size.height;
  }

  /**
   * Gives the picture another height, see resize().
   */
  set height(height: number) {
    this.resize(this.width, height);
  }

  /**
   * Gives the picture another size. Unlike a canvas, it keeps the pixels
   * that lie within the new size; new ones have no paint.
   */
  private resize(width: number, height: number): void {
    const data = new Uint8ClampedArray(4 * width * height);
    const columns = Math.min(width, this.width);
    for (let y = 0; y < Math.min(height, this.height); y++) {
      const start = 4 * y * this.width;
      data.set(this.data.subarray(start, start + 4 * columns), 4 * y * width);
    }
    this.size = { width, height };
    this.data = data;
  }

  /**
   * The canvas of the context: the picture itself.
   */
  get canvas(): this {
    return this;
  }

  /**
   * The picture row by row. A color that is not in the palette shows as "?",
   * a pixel without any paint as a blank.
   */
  get rows(): string[] {
    const symbols = new Map(
      Object.entries(palette).map(([symbol, color]) => [
        Object.values(colorToRgb(color)).join(),
        symbol,
      ]),
    );
    const rows: string[] = [];
    for (let y = 0; y < this.height; y++) {
      let row = '';
      for (let x = 0; x < this.width; x++) {
        const index = 4 * (y * this.width + x);
        row +=
          this.data[index + 3] === 0
            ? ' '
            : (symbols.get(this.data.slice(index, index + 3).join()) ?? '?');
      }
      rows.push(row);
    }
    return rows;
  }

  fillRect(x: number, y: number, width: number, height: number): void {
    const inverts =
      this.globalCompositeOperation === 'difference' &&
      this.fillStyle === 'white';
    for (let row = y; row < y + height; row++) {
      for (let column = x; column < x + width; column++) {
        if (inverts) {
          this.invertPixel(column, row);
        } else {
          this.setPixel(column, row, this.fillStyle);
        }
      }
    }
  }

  /**
   * Removes the paint from the given part of the picture.
   */
  clearRect(x: number, y: number, width: number, height: number): void {
    for (let row = y; row < y + height; row++) {
      this.data.fill(
        0,
        4 * (row * this.width + x),
        4 * (row * this.width + x + width),
      );
    }
  }

  /**
   * Returns pixels without any paint.
   */
  createImageData(width: number, height: number): PictureData {
    return { data: new Uint8ClampedArray(4 * width * height), width, height };
  }

  /**
   * Reads the pixels at the given position. As on a canvas, those that lie
   * outside of the picture have no paint.
   */
  getImageData(
    left: number,
    top: number,
    width: number,
    height: number,
  ): PictureData {
    const data = new Uint8ClampedArray(4 * width * height);
    this.pixelsRead += width * height;
    const first = Math.max(0, -left);
    const end = Math.min(width, this.width - left);
    for (
      let y = Math.max(0, -top);
      y < Math.min(height, this.height - top);
      y++
    ) {
      if (first < end) {
        const start = 4 * ((top + y) * this.width + left);
        data.set(
          this.data.slice(start + 4 * first, start + 4 * end),
          4 * (y * width + first),
        );
      }
    }
    return { data, width, height };
  }

  /**
   * Writes the pixels at the given position. As on a canvas, those that lie
   * outside of the picture are left out.
   */
  putImageData(
    { data, width, height }: PictureData,
    left: number,
    top: number,
  ): void {
    const first = Math.max(0, -left);
    const end = Math.min(width, this.width - left);
    for (
      let y = Math.max(0, -top);
      y < Math.min(height, this.height - top);
      y++
    ) {
      if (first < end) {
        const row = data.slice(4 * (y * width + first), 4 * (y * width + end));
        this.data.set(row, 4 * ((top + y) * this.width + left + first));
      }
    }
  }

  /**
   * Inverts the color of a pixel, as a fill with white and the composite
   * operation "difference" does on a canvas.
   */
  private invertPixel(x: number, y: number): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
      return;
    }
    const index = 4 * (y * this.width + x);
    for (let channel = index; channel < index + 3; channel++) {
      this.data[channel] = 255 - this.data[channel];
    }
    this.data[index + 3] = 255;
  }

  /**
   * Paints a pixel. As on a canvas, one outside of the picture is left out.
   */
  private setPixel(x: number, y: number, color: string): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
      return;
    }
    const { r, g, b } = colorToRgb(color);
    this.data.set([r, g, b, 255], 4 * (y * this.width + x));
  }
}
