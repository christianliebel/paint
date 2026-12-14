import { html, type TemplateResult } from 'lit';
import {
  getFramedPatternPath,
  getPatternLevel,
  parseColor,
} from './black-and-white';

/**
 * Returns a graphic of the pattern of a color in its black frame, see
 * getFramedPatternPath(), or undefined if the text is not a color.
 */
export function renderPattern(
  color: string,
  frameSize: number,
  inset: number,
): TemplateResult | undefined {
  const rgb = parseColor(color);
  if (!rgb) {
    return undefined;
  }

  const size = frameSize - inset;
  const path = getFramedPatternPath(getPatternLevel(rgb), frameSize, inset);
  return html`<svg
    width="${size}"
    height="${size}"
    viewBox="0 0 ${size} ${size}"
    shape-rendering="crispEdges"
    style="position: absolute; left: 0; top: 0; display: block"
  >
    <rect width="${size}" height="${size}" fill="#fff" />
    <path d="${path}" fill="#000" />
  </svg>`;
}
