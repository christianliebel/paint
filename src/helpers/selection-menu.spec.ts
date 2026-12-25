import { getFreeFormSelection } from './free-form';
import { getAreaMenuPoint, keepMenuOnScreen } from './selection-menu';

describe('getAreaMenuPoint', () => {
  // Measured in Windows 95: after a path of the right button, the menu
  // opens at the pixel one right of and below the largest x and y of the
  // corners; at 400 % as well (the path ending at (40, 50)).
  test.each<[string, string, { x: number; y: number }]>([
    ['a click at (300, 200)', '300,200', { x: 301, y: 201 }],
    ['a path to (40, 50) at 400 %', '20,40;40,40;40,50', { x: 41, y: 51 }],
  ])('opens the menu after %s', (_path, cornersText, point) => {
    const corners = cornersText.split(';').map((corner) => {
      const [x, y] = corner.split(',').map(Number);
      return { x, y };
    });

    expect(getAreaMenuPoint(getFreeFormSelection(corners))).toEqual(point);
  });
});

describe('keepMenuOnScreen', () => {
  // Measured in Windows 95 on a screen of 800 by 600 pixels with a menu of
  // 123 by 194 pixels: it opens to the left of a place near the right edge
  // and is pushed up near the lower edge.
  test.each<[string, [number, number], [number, number]]>([
    ['where it fits', [186, 167], [186, 167]],
    ['near the right edge', [756, 379], [633, 379]],
    ['near the right and the lower edge', [756, 439], [633, 406]],
    ['near the lower edge', [706, 439], [583, 406]],
  ])('places the menu %s', (_case, [x, y], [left, top]) => {
    expect(
      keepMenuOnScreen(
        { x, y },
        { width: 123, height: 194 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ x: left, y: top });
  });

  // Measured in Windows 95 Paint, maximized, with a box selected and
  // clicked with the right button: "<pointer x y> <menu x y>". The menu
  // opens at the pointer where it ends at the screen's last column or row
  // at the latest, to the left of the pointer where it would reach past
  // the last column, and pushed up to end at the last row where it would
  // reach past it, over the task bar: both limits read on both sides.
  test.each([
    '677 300 677 300',
    '678 300 555 300',
    '500 406 500 406',
    '500 407 500 406',
    '500 378 500 378',
    '500 379 500 379',
    '677 406 677 406',
    '678 407 555 406',
    '770 470 647 406',
    '400 200 400 200',
  ])('places the menu as "%s"', (line) => {
    const [x, y, left, top] = line.split(' ').map(Number);
    expect(
      keepMenuOnScreen(
        { x, y },
        { width: 123, height: 194 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ x: left, y: top });
  });

  // Not measured: a screen too small for the menu either way.
  test('keeps the menu inside of a screen that is too small', () => {
    expect(
      keepMenuOnScreen(
        { x: 50, y: 50 },
        { width: 123, height: 194 },
        { width: 100, height: 100 },
      ),
    ).toEqual({ x: 0, y: 0 });
  });

  // Not measured: the pointer cannot leave the screen in Windows 95, but it
  // can leave the window of a browser while a button is held.
  test.each<[string, [number, number], [number, number]]>([
    ['right of the screen', [900, 100], [677, 100]],
    ['below the screen', [100, 700], [100, 406]],
    ['left of and above the screen', [-40, -20], [0, 0]],
  ])('pushes the menu back from a place %s', (_case, [x, y], [left, top]) => {
    expect(
      keepMenuOnScreen(
        { x, y },
        { width: 123, height: 194 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ x: left, y: top });
  });
});
