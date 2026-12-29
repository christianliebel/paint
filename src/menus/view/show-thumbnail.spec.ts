import type { DrawingContext } from '../../models/drawing-context';
import { useOwnLocalStorage } from '../../testing/storage';
import { ShowThumbnailAction } from './show-thumbnail';

/**
 * A drawing context whose picture is enlarged that many times, with the
 * thumbnail turned on or off.
 */
function createContext(magnifierSize: number, thumbnail: boolean) {
  return {
    magnifierSize,
    view: { thumbnail },
    element: null,
  } as DrawingContext;
}

describe('View > Zoom > Show Thumbnail', () => {
  const getStorage = useOwnLocalStorage();

  // Measured in Windows 95 Paint, in the open View > Zoom menu: grey at
  // 100 %, enabled at 200, 400, 600 and 800 %; checked while the thumbnail
  // is on, also grey at 100 % at a first start.
  test.each([
    [1, true, false, true],
    [1, false, false, false],
    [2, true, true, true],
    [4, false, true, false],
    [4, true, true, true],
    [6, true, true, true],
    [8, false, true, false],
  ])('at %i times the size, on: %s, enabled %s, checked %s', (...values) => {
    const [size, on, enabled, checked] = values as [
      number,
      boolean,
      boolean,
      boolean,
    ];
    const action = new ShowThumbnailAction();
    const drawingContext = createContext(size, on);

    expect(action.canExecute(drawingContext)).toBe(enabled);
    expect(action.isChecked(drawingContext)).toBe(checked);
  });

  test('shows the thumbnail and hides it again', () => {
    const action = new ShowThumbnailAction();
    const drawingContext = createContext(4, false);

    action.execute(drawingContext);
    expect(drawingContext.view.thumbnail).toBe(true);
    expect(getStorage().getItem('paint.showThumbnail')).toBe('true');

    action.execute(drawingContext);
    expect(drawingContext.view.thumbnail).toBe(false);
    expect(getStorage().getItem('paint.showThumbnail')).toBe('false');
  });
});
