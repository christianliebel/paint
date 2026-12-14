import { html, type TemplateResult } from 'lit';
import { getPatternLevel, isPatternBlack, parseColor } from './black-and-white';

/**
 * Returns a graphic of the given size that shows the pattern of a color in
 * black and white, for a well of the color box or a box of the indicator,
 * or undefined if the text is not a color.
 *
 * Measured in Windows 95 Paint: a well shows its pattern from the corner of
 * its black frame, which lies one pixel outside of the part that shows the
 * color: the first pixel of that part is the pattern's second pixel of its
 * second row. The boxes of the indicator do the same.
 */
export function renderPattern(
  color: string,
  width: number,
  height: number,
): TemplateResult | undefined {
  const rgb = parseColor(color);
  if (!rgb) {
    return undefined;
  }

  const level = getPatternLevel(rgb);
  let path = '';
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (isPatternBlack(level, x + 1, y + 1)) {
        path += `M${x} ${y}h1v1h-1z`;
      }
    }
  }
  return html`<svg
    width="${width}"
    height="${height}"
    viewBox="0 0 ${width} ${height}"
    shape-rendering="crispEdges"
    style="position: absolute; left: 0; top: 0; display: block"
  >
    <rect width="${width}" height="${height}" fill="#fff" />
    <path d="${path}" fill="#000" />
  </svg>`;
}
