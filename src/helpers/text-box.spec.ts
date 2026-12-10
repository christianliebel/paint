import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import { getOpenTextBox, getTextBox } from './text-box';

const picture = { width: 1024, height: 768 };

/**
 * The smallest box of a click with Arial 12, measured in Windows 95 Paint.
 */
const arial12 = { width: 40, height: 19 };

describe('getTextBox', () => {
  // Measured in Windows 95 Paint: the box covers the pixel of the press but
  // not the one of the release, whichever way it is dragged.
  test.each<[string, Point, Point]>([
    ['down and to the right', { x: 100, y: 100 }, { x: 220, y: 140 }],
    ['up and to the left', { x: 220, y: 140 }, { x: 100, y: 100 }],
    ['down and to the left', { x: 220, y: 100 }, { x: 100, y: 140 }],
  ])('makes a box of 120 by 40 for a drag %s', (_way, press, release) => {
    expect(getTextBox(press, release, arial12, picture)).toEqual<Box>({
      x: 100,
      y: 100,
      width: 120,
      height: 40,
    });
  });

  // Measured in Windows 95 Paint with Arial 12: a click or a short drag
  // gives the smallest box at the press, each direction by itself.
  test.each<[string, Point, Box]>([
    ['a click', { x: 0, y: 0 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['1 by 1', { x: 1, y: 1 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['5 by 3', { x: 5, y: 3 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['20 by 10', { x: 20, y: 10 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['120 by 0', { x: 120, y: 0 }, { x: 100, y: 100, width: 120, height: 19 }],
    ['0 by 40', { x: 0, y: 40 }, { x: 100, y: 100, width: 40, height: 40 }],
  ])('makes the smallest box for %s', (_drag, { x, y }, box) => {
    const press = { x: 100, y: 100 };
    const release = { x: press.x + x, y: press.y + y };
    expect(getTextBox(press, release, arial12, picture)).toEqual(box);
  });

  // Measured in Windows 95 Paint on a picture of 200 by 120: a drag from
  // (150, 80) by (120, 80) ends at the edge of the picture, where the status
  // bar showed 50x40.
  test('ends a drag that leaves the picture at its edge', () => {
    expect(
      getTextBox(
        { x: 150, y: 80 },
        { x: 270, y: 160 },
        { width: 20, height: 14 },
        { width: 200, height: 120 },
      ),
    ).toEqual<Box>({ x: 150, y: 80, width: 49, height: 39 });
  });

  test('ends a drag that leaves the picture upwards or to the left at that edge', () => {
    expect(
      getTextBox(
        { x: 30, y: 25 },
        { x: -40, y: -10 },
        { width: 20, height: 14 },
        { width: 200, height: 120 },
      ),
    ).toEqual<Box>({ x: 0, y: 0, width: 30, height: 25 });
  });
});

describe('getOpenTextBox', () => {
  test.each<[string, boolean, Box | undefined]>([
    ['the box while it is open', true, { x: 1, y: 2, width: 3, height: 4 }],
    ['nothing once the text has ended', false, undefined],
  ])('returns %s', (_description, active, box) => {
    const text = {
      font: 'Arial',
      size: 12,
      showToolbar: false,
      bold: false,
      italic: false,
      underline: false,
    };
    expect(
      getOpenTextBox({ ...text, active, x: 1, y: 2, width: 3, height: 4 }),
    ).toEqual(box);
  });
});
