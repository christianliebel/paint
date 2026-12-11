import type { DrawingContext } from '../../models/drawing-context';
import { LargeSizeAction } from './large-size';
import { NormalSizeAction } from './normal-size';

/**
 * A drawing context whose picture is enlarged that many times.
 */
function createContext(magnifierSize: number): DrawingContext {
  return { magnifierSize } as DrawingContext;
}

// Measured in Windows 95 Paint, in the open View > Zoom menu at each size:
// Normal Size is grey at 100 %, Large Size is grey at 400 %.
describe('the sizes of the View > Zoom menu', () => {
  test.each([
    [1, false, true],
    [2, true, true],
    [4, true, false],
    [6, true, true],
    [8, true, true],
  ])('can be chosen at %i times the size: %s, %s', (size, normal, large) => {
    const drawingContext = createContext(size);

    expect(new NormalSizeAction().canExecute(drawingContext)).toBe(normal);
    expect(new LargeSizeAction().canExecute(drawingContext)).toBe(large);
  });
});
