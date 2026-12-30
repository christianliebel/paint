import { getPatternLevel, isPatternBlack, parseColor } from './black-and-white';
import type { ToolCursor } from '../models/tool-cursor';

/**
 * The size of a pattern in pixels of the picture.
 */
const PATTERN_SIZE = 8;

/**
 * Returns the CSS of what the box of a tool shows inside its outline, see
 * ToolCursor, at the given zoom factor: the color, or in black and white the
 * pattern of the color, as the picture has it under the box.
 *
 * Measured in Windows 95 Paint, in black and white with the secondary color
 * 947878 kept from colors: the box of the Eraser of eight pixels is a black
 * outline around six by six pixels of the color's pattern, in the phase of
 * the picture's pattern, the pattern the Eraser erases with (2 of 2). The
 * pattern of that color has two phases only, so whether it is aligned to
 * the picture or to the box is not told apart; here it is the picture's.
 * Not measured: the box in black and white while the picture is enlarged.
 */
export function getToolCursorFill(
  { x, y, color }: ToolCursor,
  magnifierSize: number,
  blackAndWhite: boolean,
): Record<string, string> {
  const rgb = blackAndWhite ? parseColor(color) : undefined;
  if (!rgb) {
    return { 'background-color': color };
  }

  const level = getPatternLevel(rgb);
  let path = '';
  for (let row = 0; row < PATTERN_SIZE; row++) {
    for (let column = 0; column < PATTERN_SIZE; column++) {
      if (isPatternBlack(level, column, row)) {
        path += `M${column} ${row}h1v1h-1z`;
      }
    }
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" ` +
    `shape-rendering="crispEdges"><rect width="8" height="8" fill="#fff"/>` +
    `<path d="${path}"/></svg>`;
  const tile = PATTERN_SIZE * magnifierSize;
  // The box begins at its column and row of the picture, so the pattern is
  // moved back to the picture's upper left corner.
  const offset = (value: number) =>
    `${-(((value % PATTERN_SIZE) + PATTERN_SIZE) % PATTERN_SIZE) * magnifierSize}px`;
  return {
    'background-image': `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    'background-size': `${tile}px ${tile}px`,
    'background-position': `${offset(x)} ${offset(y)}`,
    'background-origin': 'border-box',
  };
}
