import type { Point } from '../models/point';
import type { TextContext } from '../models/text-context';
import {
  FONTS_WINDOW_SIZE,
  getFontsWindowPlace,
  moveFontsWindowForBox,
} from './fonts-window';

/**
 * Where the picture's first pixel lay on the screen of Windows 95 Paint in
 * the measurements: boxes are named by their place in the picture there.
 */
const PICTURE = { x: 66, y: 47 };

describe('getFontsWindowPlace', () => {
  it('is as large as measured', () => {
    expect(FONTS_WINDOW_SIZE).toEqual({ width: 343, height: 51 });
  });

  // Measured in Windows 95 Paint: the window's place before, the box (its
  // place in the picture and its size) and where the window showed.
  test.each<[string, number[], number[], number[]]>([
    ['the first box at (100, 100)', [145, 145], [100, 100, 200, 60], [145, 92]],
    ['a box at (300, 20)', [145, 70], [300, 20, 200, 60], [145, 12]],
    ['a box at (300, 30)', [145, 92], [300, 30, 100, 40], [145, 22]],
    ['a box at (100, 10)', [145, 22], [100, 10, 100, 40], [145, 2]],
    ['a box at the first row', [145, 12], [300, 0, 200, 60], [145, -8]],
    [
      'a box on the dragged window',
      [400, 300],
      [400, 300, 100, 40],
      [400, 292],
    ],
    ['a box on its last row', [145, 142], [300, 145, 200, 60], [145, 137]],
    [
      'a box on its last row again',
      [145, 137],
      [300, 140, 200, 60],
      [145, 132],
    ],
    ['a box on its last column', [145, 132], [421, 100, 200, 60], [145, 92]],
  ])('moves out of the way of %s', (_case, last, box, place) => {
    const [x, y, width, height] = box;
    const screenBox = { x: PICTURE.x + x, y: PICTURE.y + y, width, height };
    expect(
      getFontsWindowPlace({ x: last[0], y: last[1] }, screenBox),
    ).toEqual<Point>({ x: place[0], y: place[1] });
  });

  test.each<[string, number[], number[]]>([
    ['below its last row', [145, 142], [300, 146, 100, 40]],
    ['further below', [145, 137], [300, 144, 200, 60]],
    ['after its last column', [145, 132], [422, 100, 200, 60]],
    ['to its right', [145, 92], [650, 20, 100, 40]],
    ['below it', [145, 2], [100, 300, 100, 40]],
    ['beside the dragged window', [145, 200], [500, 150, 200, 60]],
  ])('stays where it is for a box %s', (_case, last, box) => {
    const [x, y, width, height] = box;
    const screenBox = { x: PICTURE.x + x, y: PICTURE.y + y, width, height };
    const place = { x: last[0], y: last[1] };
    expect(getFontsWindowPlace(place, screenBox)).toEqual<Point>(place);
  });

  it('comes back onto the screen for the next box', () => {
    const box = {
      x: PICTURE.x + 100,
      y: PICTURE.y + 200,
      width: 200,
      height: 60,
    };
    expect(getFontsWindowPlace({ x: 145, y: -8 }, box)).toEqual<Point>({
      x: 145,
      y: 0,
    });
  });
});

describe('moveFontsWindowForBox', () => {
  const textAt = (x: number, y: number): TextContext => ({
    active: true,
    font: 'Arial',
    size: 12,
    showToolbar: false,
    bold: false,
    italic: false,
    underline: false,
    x,
    y,
    width: 100,
    height: 40,
  });

  // Measured in Windows 95 Paint: the window at (145, 92) with the picture
  // at (66, 47), the place the reference installation had kept; a box at
  // (100, 10) moved it to row 2.
  it('begins where the reference had it and moves for a box in its way', () => {
    const text = textAt(100, 10);
    moveFontsWindowForBox(text, PICTURE);
    expect(text.fontsWindow).toEqual<Point>({ x: 145, y: 2 });
  });

  it('stays where it is for a box out of its way', () => {
    const text = { ...textAt(300, 200), fontsWindow: { x: 400, y: 300 } };
    moveFontsWindowForBox(text, PICTURE);
    expect(text.fontsWindow).toEqual<Point>({ x: 400, y: 300 });
  });
});
