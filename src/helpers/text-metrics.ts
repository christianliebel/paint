import type { Size } from '../models/size';
import type { TextContext } from '../models/text-context';
import { quoteFontFamily } from './quote-font-family';

/**
 * What the font of a text depends on. The size is given in points.
 */
type TextStyle = Pick<TextContext, 'font' | 'size' | 'bold' | 'italic'>;

/**
 * The font of a text as the browser draws it.
 */
export interface TextFont {
  /**
   * The font as the canvas takes it.
   */
  font: string;

  /**
   * The size of the font in pixels.
   */
  pixels: number;

  /**
   * How far the lines of the text lie apart, in pixels.
   */
  pitch: number;

  /**
   * How far the baseline of a line lies below its first row, in pixels.
   */
  baseline: number;
}

/**
 * The size in pixels at which the height of a font is measured.
 */
const MEASURED_PIXELS = 1000;

/**
 * How high a font is above and below its baseline, for each pixel of its
 * size, where the browser cannot tell.
 */
const ESTIMATED_HEIGHT = { ascent: 0.9, descent: 0.2 };

/**
 * Returns how far the lines of a text of the given size in points lie apart,
 * in pixels.
 *
 * Measured in Windows 95 Paint with Arial, Abadi MT Condensed Light, Courier
 * New and Times New Roman: the distance is nearly the same in every font,
 * and it is the height of the smallest box. It is four thirds of the size,
 * rounded, and three pixels more: 14 pixels at 8 points, 19 at 12, 35 at 24,
 * 67 at 48 and 99 at 72. Of 47 measured sizes and fonts, 40 had exactly
 * that; the others had one or two pixels less (Arial 20 had 28, Courier New
 * 24 had 33), which a font of the browser cannot show alike.
 */
export function getLinePitch(points: number): number {
  return Math.round((points * 4) / 3) + 3;
}

/**
 * Returns the size in whole pixels of a font whose lines are as high as the
 * given pitch: the largest size at which the part above the baseline and the
 * part below it, each rounded to whole pixels, fit into the pitch. The
 * heights are given for each pixel of the font's size.
 *
 * Measured in Windows 95 Paint: the size of a text sets the height of its
 * lines, not the size of its characters, so that the lines of every font of
 * the same size lie equally far apart. A line of Arial at 72 points is 99
 * pixels high, and its capitals are 63 pixels high: those of Arial at 88
 * pixels.
 */
export function getFontPixels(
  pitch: number,
  ascent: number,
  descent: number,
): number {
  // A font that tells no height, or next to none, is taken as high as its
  // size.
  const height = ascent + descent;
  if (Number.isNaN(height) || height < 0.01) {
    return Math.max(1, Math.floor(pitch));
  }

  const fits = (pixels: number): boolean =>
    Math.round(ascent * pixels) + Math.round(descent * pixels) <= pitch;
  let pixels = Math.floor(pitch / (ascent + descent)) + 1;
  // Beyond the whole numbers the page counts exactly, a step down changes
  // nothing: the search ends there.
  while (pixels > 1 && !fits(pixels) && pixels - 1 < pixels) {
    pixels--;
  }
  return Math.max(1, pixels);
}

/**
 * Returns the font as the canvas takes it.
 */
function describeFont({ font, bold, italic }: TextStyle, pixels: number) {
  const italicStyle = italic ? 'italic ' : '';
  const boldStyle = bold ? 'bold ' : '';
  return `${italicStyle}${boldStyle}${pixels}px ${quoteFontFamily(font)}`;
}

/**
 * Returns the font in which the browser draws a text of the given style,
 * see getLinePitch() and getFontPixels(). The lines begin with their first
 * row, so the baseline lies as far below it as the font reaches above it.
 *
 * Measured in Windows 95 Paint: the last row of the capitals lay 10 rows
 * below the first row of the line with Arial at 8 points, 14 at 12 points,
 * 27 at 24 points and 53 at 48 points.
 */
export function getTextFont(
  context: CanvasRenderingContext2D,
  text: TextStyle,
): TextFont {
  context.font = describeFont(text, MEASURED_PIXELS);
  const metrics = context.measureText('') as Partial<TextMetrics>;
  const ascent =
    (metrics.fontBoundingBoxAscent ??
      ESTIMATED_HEIGHT.ascent * MEASURED_PIXELS) / MEASURED_PIXELS;
  const descent =
    (metrics.fontBoundingBoxDescent ??
      ESTIMATED_HEIGHT.descent * MEASURED_PIXELS) / MEASURED_PIXELS;
  const pitch = getLinePitch(text.size);
  const pixels = getFontPixels(pitch, ascent, descent);
  return {
    font: describeFont(text, pixels),
    pixels,
    pitch,
    baseline: Math.round(ascent * pixels),
  };
}

/**
 * How often each lowercase letter and the space occur in a thousand
 * characters of English text: the weights by which fonts give their average
 * width of a character.
 */
const LETTER_WEIGHTS: Record<string, number> = {
  a: 64,
  b: 14,
  c: 27,
  d: 35,
  e: 100,
  f: 20,
  g: 14,
  h: 42,
  i: 63,
  j: 3,
  k: 6,
  l: 35,
  m: 20,
  n: 56,
  o: 56,
  p: 17,
  q: 4,
  r: 49,
  s: 56,
  t: 71,
  u: 31,
  v: 10,
  w: 18,
  x: 3,
  y: 18,
  z: 2,
  ' ': 166,
};

/**
 * Returns the average width of a character of the font, in whole pixels:
 * the widths of the lowercase letters and of the space, weighted by how
 * often they occur.
 */
export function getAverageCharacterWidth(
  context: CanvasRenderingContext2D,
  text: TextStyle,
): number {
  context.font = getTextFont(context, text).font;
  const total = Object.entries(LETTER_WEIGHTS).reduce(
    (sum, [character, weight]) =>
      sum + context.measureText(character).width * weight,
    0,
  );
  return Math.round(total / 1000);
}

/**
 * Returns the size of the smallest box for a text in the given font.
 *
 * Measured in Windows 95 Paint: the smallest box is one line high and five
 * average characters wide, so its width is always a multiple of five. With
 * Arial at 8, 12, 18 and 36 points it was 25 by 14, 40 by 19, 55 by 27 and
 * 100 by 50 pixels, with Abadi MT Condensed Light at 8 and 24 points 20 by
 * 14 and 50 by 35. The average of the browser's font is not the one of the
 * fonts of Windows 95: with large sizes of Arial, a box may be one
 * character wider.
 */
export function getSmallestTextBox(
  context: CanvasRenderingContext2D,
  text: TextStyle,
): Size {
  return {
    width: 5 * getAverageCharacterWidth(context, text),
    height: getTextFont(context, text).pitch,
  };
}
