import type { Size } from '../models/size';
import type { TextContext } from '../models/text-context';
import { quoteFontFamily } from './quote-font-family';

/**
 * What the font of a text depends on.
 */
type TextStyle = Pick<TextContext, 'font' | 'size' | 'bold' | 'italic'>;

/**
 * Returns the font of the text as the canvas takes it.
 */
export function getTextFont({ font, size, bold, italic }: TextStyle): string {
  const italicStyle = italic ? 'italic ' : '';
  const boldStyle = bold ? 'bold ' : '';
  return `${italicStyle}${boldStyle}${size}px ${quoteFontFamily(font)}`;
}

/**
 * Returns how far the lines of a text in the given font lie apart: from the
 * top of the highest character of the font to the bottom of the lowest one.
 */
export function getLineHeight(
  context: CanvasRenderingContext2D,
  text: TextStyle,
): number {
  context.font = getTextFont(text);
  const metrics = context.measureText('') as Partial<TextMetrics>;
  if (
    typeof metrics.fontBoundingBoxAscent === 'number' &&
    typeof metrics.fontBoundingBoxDescent === 'number'
  ) {
    return metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
  }

  // Advanced text measurements not available. Roughly estimate line height.
  return text.size * 1.2;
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
  context.font = getTextFont(text);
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
    height: Math.ceil(getLineHeight(context, text)),
  };
}
