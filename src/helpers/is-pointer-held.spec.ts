import type { DrawingContext } from '../models/drawing-context';
import { isPointerHeld } from './is-pointer-held';

describe('isPointerHeld', () => {
  test.each<[string, DrawingContext['element'], boolean]>([
    [
      'the canvas says that a button is held',
      { isPointerHeld: true } as DrawingContext['element'],
      true,
    ],
    [
      'the canvas says that no button is held',
      { isPointerHeld: false } as DrawingContext['element'],
      false,
    ],
    ['there is no canvas yet', null, false],
  ])('tells if %s', (_state, element, expected) => {
    expect(isPointerHeld({ element } as DrawingContext)).toBe(expected);
  });
});
