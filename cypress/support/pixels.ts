/**
 * Pure helpers for the pixels of the picture: reading them from a canvas,
 * describing expected pictures and decoding the measured pictures of the
 * unit tests' fixtures.
 */

/*
 * Colours are written "#rrggbb", lower case. A pixel that is not fully
 * opaque gets its alpha appended.
 */

export const WHITE = '#ffffff';
export const BLACK = '#000000';
export const RED = '#ff0000';
export const BLUE = '#0000ff';

/**
 * A part of the picture: its upper left corner and its rows of pixels, each
 * row a list of colours.
 */
export interface PixelArea {
  left: number;
  top: number;
  rows: string[][];
}

/**
 * Rows of symbols with the place of their upper left corner in the picture:
 * every symbol stands for one pixel, see Legend.
 */
export interface SymbolPicture {
  left: number;
  top: number;
  rows: string[];
}

/**
 * The colour each symbol of a SymbolPicture stands for.
 */
export type Legend = Record<string, string>;

function toHex(
  red: number,
  green: number,
  blue: number,
  alpha: number,
): string {
  const hex = [red, green, blue]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('');
  return alpha === 255 ? `#${hex}` : `#${hex}${alpha.toString(16)}`;
}

/**
 * Returns a colour of the application, written "#RRGGBB" or "rgb(r g b)",
 * as "#rrggbb".
 */
export function cssToHex(color: string): string {
  const channels = /^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)\)$/.exec(color.trim());
  return channels
    ? toHex(Number(channels[1]), Number(channels[2]), Number(channels[3]), 255)
    : color.trim().toLowerCase();
}

/**
 * Reads the pixels of the given part of a canvas.
 */
export function readArea(
  canvas: HTMLCanvasElement,
  left: number,
  top: number,
  width: number,
  height: number,
): PixelArea {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('The picture has no 2D context.');
  }
  const { data } = context.getImageData(left, top, width, height);
  const rows: string[][] = [];
  for (let y = 0; y < height; y++) {
    const row: string[] = [];
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      row.push(toHex(data[i], data[i + 1], data[i + 2], data[i + 3]));
    }
    rows.push(row);
  }
  return { left, top, rows };
}

/**
 * Returns the colour of a pixel of an area, given in the picture's
 * coordinates.
 */
export function pixelAt(area: PixelArea, x: number, y: number): string {
  return area.rows[y - area.top]?.[x - area.left];
}

/**
 * Returns the smallest box that holds every pixel of the area whose colour
 * is not the given background, or null if there is none.
 */
export function boundingBox(
  area: PixelArea,
  background: string = WHITE,
): { left: number; top: number; right: number; bottom: number } | null {
  let box: { left: number; top: number; right: number; bottom: number } | null =
    null;
  area.rows.forEach((row, dy) =>
    row.forEach((color, dx) => {
      if (color === background) {
        return;
      }
      const x = area.left + dx;
      const y = area.top + dy;
      box = box
        ? {
            left: Math.min(box.left, x),
            top: Math.min(box.top, y),
            right: Math.max(box.right, x),
            bottom: Math.max(box.bottom, y),
          }
        : { left: x, top: y, right: x, bottom: y };
    }),
  );
  return box;
}

/**
 * Counts the pixels of the area that have the given colour.
 */
export function countColor(area: PixelArea, color: string): number {
  return area.rows.reduce(
    (count, row) => count + row.filter((pixel) => pixel === color).length,
    0,
  );
}

/**
 * Turns an area into rows of symbols by the legend; a colour the legend does
 * not know shows as "?". Comparing these rows gives a readable difference.
 */
export function toSymbols(area: PixelArea, legend: Legend): string[] {
  const symbols = new Map(
    Object.entries(legend).map(([symbol, color]) => [color, symbol]),
  );
  return area.rows.map((row) =>
    row.map((color) => symbols.get(color) ?? '?').join(''),
  );
}

/**
 * Returns the rows of a picture, all of the same width, joined by line
 * breaks: what symbols() yields where the canvas shows the picture.
 */
export function symbolRows({ rows }: SymbolPicture): string {
  const width = Math.max(...rows.map((row) => row.length));
  return rows.map((row) => row.padEnd(width, '.')).join('\n');
}

/**
 * Returns the given picture with a margin of untouched pixels ("." in the
 * legend) around it, so that a comparison also finds pixels painted next to
 * the expected ones.
 */
export function withMargin(
  picture: SymbolPicture,
  margin: number,
): SymbolPicture {
  const width = Math.max(0, ...picture.rows.map((row) => row.length));
  const padded = picture.rows.map(
    (row) =>
      `${'.'.repeat(margin)}${row.padEnd(width, '.')}${'.'.repeat(margin)}`,
  );
  const empty = '.'.repeat(width + 2 * margin);
  const ring = Array.from({ length: margin }, () => empty);
  return {
    left: picture.left - margin,
    top: picture.top - margin,
    rows: [...ring, ...padded, ...ring],
  };
}

/**
 * Returns the lines of a fixture of the unit tests that are not comments,
 * each split into its fields.
 */
export function fixtureLines(text: string): string[][] {
  return text
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(' '));
}

/**
 * Returns the fields of the line of a fixture that begins with the given
 * fields.
 */
export function fixtureLine(text: string, ...key: string[]): string[] {
  const line = fixtureLines(text).find((fields) =>
    key.every((field, index) => fields[index] === field),
  );
  if (!line) {
    throw new Error(`No line "${key.join(' ')}" in the fixture.`);
  }
  return line;
}

/**
 * Decodes rows that list runs of painted pixels as "<first>-<last>" or as
 * a single column, separated by "," within a row and "/" between rows: the
 * strokes of the Pencil, the Brush and the Eraser and the lines of the Line
 * tool. Painted pixels become "#", the others ".".
 */
export function decodeRuns(rows: string): string[] {
  return rows.split('/').map((row) => {
    let pixels = '';
    row
      .split(',')
      .filter(Boolean)
      .forEach((run) => {
        const [first, last = first] = run.split('-').map(Number);
        pixels = pixels.padEnd(first, '.') + '#'.repeat(last - first + 1);
      });
    return pixels;
  });
}

/**
 * Decodes rows that are written out pixel by pixel, where "<row>*<n>" stands
 * for n equal rows: the boxes of the Rectangle, the Ellipse and the Rounded
 * Rectangle.
 */
export function decodeBox(rows: string): string[] {
  const expanded: string[] = [];
  rows.split('/').forEach((row) => {
    const [pixels, count = '1'] = row.split('*');
    for (let i = 0; i < Number(count); i++) {
      expanded.push(pixels);
    }
  });
  return expanded;
}

/**
 * Decodes rows that list runs as "<count><symbol>", without the count for a
 * single pixel: the polygons and the curves.
 */
export function decodeCounted(rows: string): string[] {
  return rows.split('/').map((row) => {
    let pixels = '';
    let count = '';
    for (const character of row) {
      if (/\d/.test(character)) {
        count += character;
      } else {
        pixels += character.repeat(Number(count || 1));
        count = '';
      }
    }
    return pixels;
  });
}
