import { join } from 'node:path';
import type { DrawingContext } from '../models/drawing-context';
import type { Tool, ToolColor } from '../models/tool';
import { palette, Picture } from '../testing/picture';
import { parseCorners, readFills } from '../testing/win95-shapes';
import { FillTool } from './fill';

const fills = readFills(join(__dirname, '__fixtures__'), ['win95-fill.txt']);

/**
 * The colors a tool gets for a button: red is the primary color and blue the
 * secondary one.
 */
const buttons: Record<string, ToolColor> = {
  left: {
    stroke: { key: 'primary', value: palette.r },
    fill: { key: 'secondary', value: palette.b },
  },
  right: {
    stroke: { key: 'secondary', value: palette.b },
    fill: { key: 'primary', value: palette.r },
  },
};

describe('FillTool', () => {
  /**
   * Presses a button at the first position, moves the pointer to the second
   * one and releases the button there. Returns the picture after that.
   */
  function fill(
    rows: string[],
    from: [number, number],
    to = from,
    button = buttons.left,
  ): string[] {
    const picture = new Picture(rows);
    drag(picture, from, to, button);
    return picture.rows;
  }

  function drag(
    picture: Picture,
    from: [number, number],
    to: [number, number],
    button: ToolColor,
  ): void {
    const tool: Tool = new FillTool();
    const drawingContext = {
      canvas: picture,
      context: picture,
    } as unknown as DrawingContext;

    tool.onPointerDown?.(...from, drawingContext, button);
    tool.onPointerMove?.(...to, drawingContext, button);
    tool.onPointerUp?.(...to, drawingContext, button);
  }

  test.each(fills)(
    'fills like Windows 95: %s (%s)',
    (_name, steps, before, after) => {
      const picture = new Picture(before);

      for (const step of steps.split('>')) {
        const [button, positions] = step.split(':');
        const [from, to = from] = parseCorners(positions);
        drag(picture, from, to, buttons[button]);
      }

      expect(picture.rows).toEqual(after);
    },
  );

  test('fills the area under the pointer when the button is pressed', () => {
    expect(fill(['..#..', '..#..'], [1, 0])).toEqual(['rr#..', 'rr#..']);
  });

  test('fills with the secondary color when the other button is pressed', () => {
    expect(fill(['..#..', '..#..'], [3, 1], [3, 1], buttons.right)).toEqual([
      '..#bb',
      '..#bb',
    ]);
  });

  test('fills nothing where the pointer is moved to or released', () => {
    expect(fill(['..#..', '..#..'], [1, 0], [4, 1])).toEqual([
      'rr#..',
      'rr#..',
    ]);
  });

  // Pick Color and a loaded palette store their colors as "rgb(r g b)".
  test('fills with a color that Pick Color has chosen', () => {
    const picked: ToolColor = {
      stroke: { key: 'primary', value: 'rgb(0 255 0)' },
      fill: { key: 'secondary', value: 'rgb(0 0 255)' },
    };

    expect(fill(['..#..', '..#..'], [1, 0], [1, 0], picked)).toEqual([
      'gg#..',
      'gg#..',
    ]);
  });

  test('fills nothing without a canvas', () => {
    const picture = new Picture(['..#..', '..#..']);
    const drawingContext = {
      canvas: null,
      context: picture,
    } as unknown as DrawingContext;

    new FillTool().onPointerDown(1, 0, drawingContext, buttons.left);

    expect(picture.rows).toEqual(['..#..', '..#..']);
  });
});
