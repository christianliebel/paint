import type { ToolCursor } from '../models/tool-cursor';
import { getPatternLevel, isPatternBlack, parseColor } from './black-and-white';
import { getToolCursorFill } from './tool-cursor-fill';

/**
 * Returns the black pixels of the pattern tile of a fill, as "x,y".
 */
function getBlackPixels(fill: Record<string, string>): string[] {
  const svg = decodeURIComponent(
    /^url\("data:image\/svg\+xml,(.*)"\)$/.exec(
      fill['background-image'],
    )?.[1] ?? '',
  );
  const path = /<path d="([^"]*)"/.exec(svg)?.[1] ?? '';
  return [...path.matchAll(/M(\d+) (\d+)h1v1h-1z/g)].map(
    ([, x, y]) => `${x},${y}`,
  );
}

/**
 * Returns whether the fill of a box shows black at a pixel of the picture,
 * at normal size: the tile repeats from the place the background position
 * gives, counted from the box's corner.
 */
function isBlackAt(
  box: ToolCursor,
  fill: Record<string, string>,
  pixel: { x: number; y: number },
): boolean {
  const [left, top] = fill['background-position']
    .split(' ')
    .map((value) => Number.parseInt(value, 10));
  const column = (((pixel.x - box.x - left) % 8) + 8) % 8;
  const row = (((pixel.y - box.y - top) % 8) + 8) % 8;
  return getBlackPixels(fill).includes(`${column},${row}`);
}

describe('getToolCursorFill', () => {
  test('fills the box with the color in colors', () => {
    expect(
      getToolCursorFill({ x: 146, y: 56, size: 8, color: '#947878' }, 1, false),
    ).toEqual({ 'background-color': '#947878' });
  });

  // Measured in Windows 95 Paint: the box of the Eraser at picture (146,56)
  // to (153,63) with the kept secondary color 947878 showed its pattern in
  // the picture's phase inside its outline: picture (147,57) white.
  test('fills the box with the pattern of the color in black and white', () => {
    const box = { x: 146, y: 56, size: 8, color: '#947878' };
    const fill = getToolCursorFill(box, 1, true);

    expect(fill['background-color']).toBeUndefined();
    expect(fill['background-origin']).toBe('border-box');
    expect(isBlackAt(box, fill, { x: 147, y: 57 })).toBe(false);
    // The pattern of 947878 has 32 white pixels of 64, every other one.
    expect(getBlackPixels(fill)).toHaveLength(32);
    expect(isBlackAt(box, fill, { x: 148, y: 57 })).toBe(true);
    expect(isBlackAt(box, fill, { x: 147, y: 58 })).toBe(true);
  });

  test('aligns the pattern to the picture wherever the box begins', () => {
    const box = { x: 147, y: 61, size: 8, color: '#947878' };
    const fill = getToolCursorFill(box, 1, true);

    expect(fill['background-position']).toBe('-3px -5px');
    expect(isBlackAt(box, fill, { x: 148, y: 62 })).toBe(false);
    expect(isBlackAt(box, fill, { x: 149, y: 62 })).toBe(true);
  });

  test('enlarges the pattern with the picture', () => {
    const fill = getToolCursorFill(
      { x: 147, y: 61, size: 8, color: '#947878' },
      4,
      true,
    );

    expect(fill['background-size']).toBe('32px 32px');
    expect(fill['background-position']).toBe('-12px -20px');
  });

  test('keeps the color for a text that is no color', () => {
    expect(
      getToolCursorFill({ x: 0, y: 0, size: 8, color: 'red' }, 1, true),
    ).toEqual({ 'background-color': 'red' });
  });

  // The pattern of 0000FF is not the same with rows and columns swapped.
  test.each<[string, number, number]>([
    ['#0000FF', 146, 56],
    ['#0000FF', -3, -5],
    ['#0000FF', 5, -2],
    ['#8080C0', -7, 3],
  ])(
    'shows the pattern of %s as the picture has it under a box at (%d,%d)',
    (color, x, y) => {
      const box = { x, y, size: 8, color };
      const fill = getToolCursorFill(box, 1, true);
      const level = getPatternLevel(parseColor(color) ?? { r: 0, g: 0, b: 0 });

      for (let row = y; row < y + 8; row++) {
        for (let column = x; column < x + 8; column++) {
          expect(isBlackAt(box, fill, { x: column, y: row })).toBe(
            isPatternBlack(level, column, row),
          );
        }
      }
    },
  );
});
