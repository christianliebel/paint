import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import { getScrollPosition } from './get-scroll-position';

describe('getScrollPosition', () => {
  test.each<[string, DrawingContext['element'], Point]>([
    [
      'the position that the canvas tells',
      { scrollPosition: { x: 120, y: 45 } } as DrawingContext['element'],
      { x: 120, y: 45 },
    ],
    [
      'the first pixel if the canvas tells none',
      {} as DrawingContext['element'],
      { x: 0, y: 0 },
    ],
    ['the first pixel if there is no canvas yet', null, { x: 0, y: 0 }],
  ])('returns %s', (_state, element, expected) => {
    expect(getScrollPosition({ element } as DrawingContext)).toEqual(expected);
  });
});
