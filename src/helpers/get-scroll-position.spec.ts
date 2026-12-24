import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import { getScrollOffset, getScrollPosition } from './get-scroll-position';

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

describe('getScrollOffset', () => {
  test.each<[string, DrawingContext['element'], Point]>([
    [
      'the offset that the canvas tells, also in parts of a pixel',
      {
        scrollOffset: { x: 37, y: 53 },
        scrollPosition: { x: 9, y: 13 },
      } as DrawingContext['element'],
      { x: 37, y: 53 },
    ],
    [
      'the position in pixels of the screen if the canvas tells no offset',
      { scrollPosition: { x: 9, y: 13 } } as DrawingContext['element'],
      { x: 36, y: 52 },
    ],
    ['nothing if there is no canvas yet', null, { x: 0, y: 0 }],
  ])('returns %s at 400 %%', (_state, element, expected) => {
    expect(
      getScrollOffset({ element, magnifierSize: 4 } as DrawingContext),
    ).toEqual(expected);
  });
});
