import { DEFAULT_PALETTE } from '../data/colors';
import { RGB_FUNCTION, type Rgb } from './color-to-rgb';

/**
 * The colors of the color box in black and white, in the order of its wells:
 * the upper row from left to right, then the lower row.
 *
 * Measured in Windows 95 Paint: in black and white, Edit Colors showed these
 * greys for the 28 wells (red, green and blue alike). Each well shows the
 * pattern of its grey, see getPatternLevel(): black, white and 26 patterns.
 */
export const BLACK_AND_WHITE_PALETTE = [
  '#000000',
  '#090909',
  '#121212',
  '#1B1B1B',
  '#252525',
  '#2E2E2E',
  '#373737',
  '#3F3F3F',
  '#494949',
  '#525252',
  '#5C5C5C',
  '#656565',
  '#6E6E6E',
  '#777777',
  '#FFFFFF',
  '#FAFAFA',
  '#F2F2F2',
  '#D4D4D4',
  '#C9C9C9',
  '#BFBFBF',
  '#B6B6B6',
  '#9F9F9F',
  '#808080',
  '#ADADAD',
  '#A4A4A4',
  '#9B9B9B',
  '#929292',
  '#898989',
];

/**
 * The number of pixels of a pattern, and the highest level, see
 * getPatternLevel().
 */
export const PATTERN_PIXELS = 64;

/**
 * The order in which the pixels of a pattern turn white as the color gets
 * lighter: a pattern of the level n has white pixels where this number is
 * below n, and black pixels elsewhere. Rows from top to bottom, eight
 * pixels each.
 *
 * Measured in Windows 95 Paint, pixel by pixel, for every level from 0 to 64
 * (the 28 wells and 40 greys typed into Edit Colors, each drawn as a filled
 * rectangle): all of them but two follow this order, see
 * SPECIAL_PATTERNS.
 */
const THRESHOLDS = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

/**
 * The patterns of the levels that do not follow THRESHOLDS, each as rows of
 * eight pixels, "#" black and "." white.
 *
 * Measured in Windows 95 Paint: the level 16 (the grey 3F, the eighth well
 * of the upper row) and the level 48 (the grey BF, the sixth well of the
 * lower row) have 16 and 48 white pixels, but in diagonal rows of dots
 * instead.
 */
const SPECIAL_PATTERNS: Partial<Record<number, string[]>> = {
  16: [
    '.###.###',
    '##.###.#',
    '.###.###',
    '##.###.#',
    '.###.###',
    '##.###.#',
    '.###.###',
    '##.###.#',
  ],
  48: [
    '..#...#.',
    '#...#...',
    '..#...#.',
    '#...#...',
    '..#...#.',
    '#...#...',
    '..#...#.',
    '#...#...',
  ],
};

/**
 * Returns the level of the pattern a color is shown and drawn with in black
 * and white: the number of white pixels among the 64 of the pattern, from 0
 * (black) to 64 (white).
 *
 * Measured in Windows 95 Paint on a screen of True Color: the level is
 * ((red + 2 green + blue) div 4 + 1) div 4. A grey g has the level
 * (g + 1) div 4 (the 28 wells and 40 greys typed into Edit Colors: 2 gives
 * 0, 3 gives 1, 62 gives 15, 63 gives 16, 255 gives 64). A color typed into
 * Edit Colors is drawn by this rule until a well is clicked: 0000FF has the
 * level 16, FF0000 16, 00FF00 32, FFFF00 48, C864FA 40, 2828C8 20, E63C0A 22,
 * 0AB4B4 34, 000080 8, 804080 24, 0028FA 20, 007DEB 30, 00CDF0 40, 3CFFF5 51
 * and EBFFCD 59 (160 of 160 fills), also after a Pencil stroke, a Fill or
 * the Brush (15 of 15), another tool, a zoom, a menu or a right click on
 * another well. The primary color 8080C0, 947878 or 937878 set in colors
 * filled the levels 36, 32 and 31 after the conversion (2 of 2 each). The well holds the grey of the color, see
 * getWellGrey(), and a click on it draws that grey's level.
 */
export function getPatternLevel({ r, g, b }: Rgb): number {
  return Math.floor((Math.floor((r + 2 * g + b) / 4) + 1) / 4);
}

/**
 * Returns the grey that a well holds in black and white when a color is
 * typed into Edit Colors for it, as "#RRGGBB". A text that is not a color
 * stays as it is.
 *
 * Measured in Windows 95 Paint on a screen of True Color: the grey is
 * 0.30 red + 0.59 green + 0.11 blue, cut to a whole number: Edit Colors
 * opened again on the well started with 76,76,76 for 255,0,0, with 51, 99,
 * 147, 195 and 243 for 0,40,250, 0,125,235, 0,205,240, 60,255,245 and
 * 235,255,205, and a click on the well drew the level of that grey, see
 * getPatternLevel(): 0000FF drew 7, FF0000 19, 00FF00 37, FFFF00 56, C864FA
 * 36, 2828C8 14, E63C0A 26, 0AB4B4 32, 000080 3 and 804080 22, and the five
 * colors above 13, 25, 37, 49 and 61 (60 of 60 fills). On a screen of 256
 * colors, ten colors typed into Edit Colors in black and white drew the
 * levels of their greys as well, 00FFFF 44, FF00FF 26, 800000 9, 008000 19
 * and 6496C8 35 among them (other weights such as 77, 151 and 28 of 256 fit
 * those ten too).
 */
export function getWellGrey(color: string): string {
  const rgb = parseColor(color);
  if (!rgb) {
    return color;
  }
  const grey = Math.floor(getBrightness(rgb))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
  return `#${grey}${grey}${grey}`;
}

/**
 * Returns whether the pattern of the given level is black at the given
 * pixel of the picture.
 *
 * Measured in Windows 95 Paint: the patterns are aligned to the upper left
 * corner of the picture, wherever a shape begins: 28 rectangles from
 * different places, one drawn while the picture was scrolled by 315 and 108
 * pixels, others at 200, 400, 600 and 800 %, after the picture's size had
 * changed, and the new part of a larger picture.
 */
export function isPatternBlack(level: number, x: number, y: number): boolean {
  const column = mod8(x);
  const row = mod8(y);
  const special = SPECIAL_PATTERNS[level];
  if (special) {
    return special[row][column] === '#';
  }
  return THRESHOLDS[row][column] >= level;
}

/**
 * Returns the remainder of a division by 8, also for a negative number.
 */
function mod8(value: number): number {
  return ((value % 8) + 8) % 8;
}

/**
 * Returns the brightness of a color, from 0 to 255.
 */
function getBrightness({ r, g, b }: Rgb): number {
  return (30 * r + 59 * g + 11 * b) / 100;
}

/**
 * Returns whether a color becomes white when the picture is converted to
 * black and white. The other colors become black: there is no dithering.
 *
 * Measured in Windows 95 Paint on a screen of True Color, with 74 colors
 * typed into Edit Colors and one color of the color box; the colors of the
 * color box measured on a screen of 256 colors fit too: a color becomes
 * white exactly when red + 2 green + blue is at least 508, so the parts
 * weigh 1/4, 1/2 and 1/4 here, not 0.30, 0.59 and 0.11. Grey 127 became
 * white and 126 black; 00FE00 white and 00FD00 black; FE00FE and FD00FF
 * white and FC00FF black; 0080FC white and 0081F8 black; A05EA0 white and
 * A05CA0 black. 0080FF, A060A0 and FF00FF became white, 00FC00 black.
 * The same rule as getPatternLevel(): the colors that become white are
 * those of the levels 32 and above.
 */
export function becomesWhite({ r, g, b }: Rgb): boolean {
  return r + 2 * g + b >= 508;
}

/**
 * Converts the pixels of a picture, as getImageData() returns them, to
 * black and white, see becomesWhite().
 */
export function convertToBlackAndWhite(data: Uint8ClampedArray): void {
  for (let index = 0; index < data.length; index += 4) {
    const value = becomesWhite({
      r: data[index],
      g: data[index + 1],
      b: data[index + 2],
    })
      ? 255
      : 0;
    data[index] = data[index + 1] = data[index + 2] = value;
  }
}

/**
 * Returns the color a line of the given width is drawn with: in black and
 * white, a line of one pixel is black or white instead of the pattern of the
 * color, by the cut of the conversion, see becomesWhite().
 *
 * Measured in Windows 95 Paint, in black and white: lines of one pixel are
 * drawn in black or white, not in the pattern of the color. This holds for
 * the Line and Curve tools, for the Pencil, for the outlines of one pixel of
 * the Rectangle, Polygon, Ellipse and Rounded Rectangle, and for the letters
 * of the Text tool. On a screen of True Color: the Pencil and the Line of
 * one pixel with each of the 28 wells drew black for the upper row and
 * white for the lower row, the grey 128 included (28 of 28 each, in a
 * converted picture and in a file of one bit); the current colors 937878
 * (red + 2 green + blue 507), 947878 (508) and 8080C0 (576), kept through
 * the conversion, drew the Pencil, the Line of one pixel, horizontal and
 * diagonal, the outlines of one pixel of the Rectangle and the Ellipse and
 * transparent letters all black, all white and all white (2 of 2, 8080C0
 * 1 of 1), the secondary color 8080C0 a Pencil stroke of the right button
 * white (2 of 2). With the kept primary color 8080C0, the Curve, the Polygon
 * and the Rounded Rectangle of one pixel drew every pixel of their strokes
 * white, and of three pixels the pattern of the color (2 of 2 each), and
 * the Line of 2, 4 and 5 pixels took the pattern as well (2 of 2). Lines
 * of 2 to 5 pixels, outlines of 2 to 5 pixels,
 * Curves of 2 to 5 pixels, and everything that is filled, take the pattern
 * (with a kept color read for the Line of 3 pixels, the Brush, the
 * Airbrush, the Eraser, Fill With Color and the filling of a Rectangle).
 */
export function getLineColor(
  color: string,
  lineWidth: number,
  { blackAndWhite }: { blackAndWhite: boolean },
): string {
  if (!blackAndWhite || lineWidth !== 1) {
    return color;
  }
  const rgb = parseColor(color);
  if (!rgb) {
    return color;
  }
  return becomesWhite(rgb) ? '#FFFFFF' : '#000000';
}

const RGB_HEX = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;

/**
 * Returns the parts of a color written as "#rrggbb" or "rgb(r g b)", the
 * ways the drawing context writes them, or undefined for any other text.
 */
export function parseColor(color: string): Rgb | undefined {
  const parts = RGB_HEX.exec(color);
  if (parts) {
    const [r, g, b] = parts.slice(1).map((part) => Number.parseInt(part, 16));
    return { r, g, b };
  }
  const numbers = RGB_FUNCTION.exec(color);
  if (numbers) {
    const [r, g, b] = numbers.slice(1).map(Number);
    return { r, g, b };
  }
  return undefined;
}

/**
 * Returns the palette of black and white that takes the place of the given
 * one.
 *
 * Measured in Windows 95 Paint: a well whose color had been changed before
 * the conversion kept its color and showed its pattern (one reading, the
 * first well); the others showed the greys of BLACK_AND_WHITE_PALETTE.
 */
export function getBlackAndWhitePalette(palette: string[]): string[] {
  return BLACK_AND_WHITE_PALETTE.map((grey, index) => {
    const color = palette[index] ?? DEFAULT_PALETTE[index];
    return isSameColor(color, DEFAULT_PALETTE[index]) ? grey : color;
  });
}

/**
 * Returns whether two texts stand for the same color, whichever way each is
 * written.
 */
export function isSameColor(first: string, second: string): boolean {
  const a = parseColor(first);
  const b = parseColor(second);
  return !!a && !!b && a.r === b.r && a.g === b.g && a.b === b.b;
}

/**
 * Returns the color that a filled area of the given color has at each pixel
 * of the picture: the color itself, or in black and white the black or the
 * white of its pattern there. For the tools that write the pixels
 * themselves.
 */
export function getPixelColor(
  color: string,
  { blackAndWhite }: { blackAndWhite: boolean },
): (x: number, y: number) => Rgb {
  const rgb = parseColor(color) ?? { r: 0, g: 0, b: 0 };
  if (!blackAndWhite) {
    return () => rgb;
  }

  const level = getPatternLevel(rgb);
  return (x, y) => (isPatternBlack(level, x, y) ? BLACK : WHITE);
}

const BLACK: Rgb = { r: 0, g: 0, b: 0 };
const WHITE: Rgb = { r: 255, g: 255, b: 255 };

/**
 * Returns the black pixels of a pattern inside a black frame, as a path of
 * squares of one pixel, and the size of the graphic. The frame is a square
 * of the given size; the graphic leaves out the given number of its upper
 * rows and left columns (the part of the frame that the element around the
 * graphic draws itself).
 *
 * Measured in Windows 95 Paint, in black and white: a well of the color box
 * is a black frame of 13 by 13 pixels around 11 by 11 pixels of its pattern,
 * and the box of the primary or the secondary color a black frame of 11 by
 * 11 pixels around 9 by 9 pixels of it. The pattern starts at the frame's
 * corner: the first pixel inside the frame is the pattern's second pixel of
 * its second row. In colors, there is no frame of black around the colors of
 * the boxes.
 */
export function getFramedPatternPath(
  level: number,
  frameSize: number,
  inset: number,
): { path: string; size: number } {
  const last = frameSize - 1;
  let path = '';
  for (let y = inset; y < frameSize; y++) {
    for (let x = inset; x < frameSize; x++) {
      const isFrame = x === 0 || y === 0 || x === last || y === last;
      if (isFrame || isPatternBlack(level, x, y)) {
        path += `M${x - inset} ${y - inset}h1v1h-1z`;
      }
    }
  }
  return { path, size: frameSize - inset };
}

/**
 * Puts the letters of a layer onto pixels of the picture, in black and
 * white: each pixel of the layer, as getImageData() returns them, that is
 * covered more than half gives the pixel of the picture below it the color
 * of the letters, fully opaque. The other pixels stay as they are.
 *
 * Measured in Windows 95 Paint: in black and white, the letters of a text
 * are plain black or white. The pixels around them stay as they are, as with
 * any transparent box, also in a file of one bit whose two colors are
 * blue and black, whose pixels of both colors are kept (2 of 2).
 */
export function stampLetters(
  layer: Uint8ClampedArray,
  pixels: Uint8ClampedArray,
  { r, g, b }: Rgb,
): void {
  for (let index = 0; index < layer.length; index += 4) {
    if (layer[index + 3] >= 128) {
      pixels.set([r, g, b, 255], index);
    }
  }
}
