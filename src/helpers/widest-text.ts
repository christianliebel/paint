/**
 * The parts of an element's computed style that the width of its text
 * depends on here.
 */
export type TextWidthStyle = Pick<
  CSSStyleDeclaration,
  'fontStyle' | 'fontWeight' | 'fontSize' | 'fontFamily' | 'letterSpacing'
>;

/**
 * What a text is measured with: a canvas's drawing context, or nothing
 * where the browser has none.
 */
export type TextMeasurer = Pick<
  CanvasRenderingContext2D,
  'font' | 'measureText'
> | null;

/**
 * Returns the advance width, in pixels, of the widest of the given texts
 * in the given style, or 0 without texts. Each text is measured as a row
 * that does not wrap shows it: its runs of spaces, tabs, line feeds and
 * carriage returns as one space, and none at its ends; other spaces, as
 * the no-break space, and the form feed and the vertical tab, which the
 * row draws as a visible sign, stay as they are. A positive letter
 * spacing is added once for each code point, which is at least as often
 * as the browser adds it; a negative one
 * is left out, so that the width is never less than the row shows. Where
 * there is nothing to measure with, each code point counts as half the
 * font's size.
 *
 * Not handled: word spacing and other properties of the text than these,
 * which a page may set; a change of the font after the measuring; the
 * width of the sign that the row draws for a control character such as
 * the form feed or the vertical tab, which the canvas measures narrower.
 */
export function measureWidestText(
  measurer: TextMeasurer,
  style: TextWidthStyle,
  texts: readonly string[],
): number {
  if (measurer) {
    measurer.font = [
      style.fontStyle,
      style.fontWeight,
      style.fontSize,
      style.fontFamily,
    ].join(' ');
  }
  const halfSize = Number.parseFloat(style.fontSize) / 2;
  const spacing = Math.max(0, Number.parseFloat(style.letterSpacing) || 0);
  return texts.reduce((widest, text) => {
    const shown = text.replace(/[ \t\n\r]+/g, ' ').replace(/^ | $/g, '');
    const characters = [...shown].length;
    const width = measurer
      ? measurer.measureText(shown).width
      : characters * halfSize;
    return Math.max(widest, width + characters * spacing);
  }, 0);
}

/**
 * The canvas that the widths of texts are measured on.
 */
let measuring: TextMeasurer | undefined;

/**
 * Returns the advance width, in pixels, of the widest of the given texts
 * in the font that the given element shows its text in, as the page gives
 * it, see measureWidestText().
 */
export function getWidestText(
  element: Element,
  texts: readonly string[],
): number {
  measuring ??= document.createElement('canvas').getContext('2d');
  return measureWidestText(measuring, getComputedStyle(element), texts);
}
