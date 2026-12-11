import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { getVisiblePicture } from './visible-picture';

/**
 * A picture of the given size in an area of the given size that is scrolled
 * that far.
 */
function createContext(
  picture: Size,
  viewSize?: Size,
  scrollPosition?: Point,
): DrawingContext {
  return {
    canvas: picture,
    element: viewSize ? { viewSize, scrollPosition } : null,
  } as unknown as DrawingContext;
}

describe('getVisiblePicture', () => {
  const large = { width: 1024, height: 768 };
  const view = { width: 715, height: 434 };

  // Measured in Windows 95 Paint: an area of 715 by 434 pixels shows the
  // columns 0 to 711 and the rows 0 to 430 of a picture that is not scrolled.
  test.each<[string, Size, Point, Box]>([
    [
      'the upper left part of a large picture',
      large,
      { x: 0, y: 0 },
      { x: 0, y: 0, width: 712, height: 431 },
    ],
    [
      'the part a scrolled picture shows, without the strip before it',
      large,
      { x: 100, y: 2 },
      { x: 97, y: 0, width: 715, height: 433 },
    ],
    [
      'the lower right part of a picture that is scrolled to its end',
      large,
      { x: 315, y: 340 },
      { x: 312, y: 337, width: 712, height: 431 },
    ],
    [
      'all of a small picture',
      { width: 200, height: 120 },
      { x: 0, y: 0 },
      { x: 0, y: 0, width: 200, height: 120 },
    ],
  ])('returns %s', (_part, picture, scrolled, visible) => {
    expect(getVisiblePicture(createContext(picture, view, scrolled))).toEqual(
      visible,
    );
  });

  test('returns all of the picture as long as nothing shows it', () => {
    expect(getVisiblePicture(createContext(large))).toEqual<Box>({
      x: 0,
      y: 0,
      ...large,
    });
  });
});
