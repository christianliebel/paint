import type { DrawingContext } from '../../models/drawing-context';
import type { Selection } from '../../models/selection';
import { Picture } from '../../testing/picture';
import { ClearSelectionAction, recordsEmptiedStep } from './clear-selection';

describe('ClearSelectionAction', () => {
  const action = new ClearSelectionAction();

  function createContext(): {
    picture: Picture;
    drawingContext: DrawingContext;
  } {
    const picture = new Picture(['rrrr', 'rrrr', 'rrrr']);
    const drawingContext = {
      context: picture,
      colors: { primary: '#000000', secondary: '#0000ff' },
      selection: { x: 1, y: 0, width: 2, height: 2 },
      history: {
        commit: jest.fn(),
        commitIfChanged: jest.fn(),
        leaveOutPixels: jest.fn(),
      },
    } as unknown as DrawingContext;
    return { picture, drawingContext };
  }

  test('is available while something is selected', () => {
    const { drawingContext } = createContext();

    expect(action.canExecute(drawingContext)).toBe(true);
    drawingContext.selection = null;
    expect(action.canExecute(drawingContext)).toBe(false);
  });

  test('fills the selection with the secondary color and removes it', () => {
    const { picture, drawingContext } = createContext();

    action.execute(drawingContext);

    expect(picture.rows).toEqual(['rbbr', 'rbbr', 'rrrr']);
    expect(drawingContext.selection).toBeNull();
  });

  // What is cancelled afterwards goes back to the last recorded step, which
  // must not bring the cleared pixels back.
  test('records a step that Undo can take back', () => {
    const { drawingContext } = createContext();

    action.execute(drawingContext);

    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint (every scene twice): sides of a polygon that
  // Undo left on the screen stay there only, outside of the box.
  test('records the step of the box', () => {
    const { drawingContext } = createContext();

    action.execute(drawingContext);

    expect(drawingContext.history?.commit).toHaveBeenCalledWith({
      x: 1,
      y: 0,
      width: 2,
      height: 2,
    });
  });

  // The step of an emptied box and the one after it alike. Not measured:
  // those sides at Del of an emptied box.
  test('records the steps of an emptied box with the box as well', () => {
    const { drawingContext } = createContext();
    (drawingContext.selection as Selection).emptied = 'box';

    action.execute(drawingContext);

    const box = { x: 1, y: 0, width: 2, height: 2 };
    expect(drawingContext.history?.commit).toHaveBeenNthCalledWith(1, box);
    expect(drawingContext.history?.commit).toHaveBeenNthCalledWith(2, box);
  });

  // Measured in Windows 95: the box goes, what it left behind stays.
  test('removes a box that has been moved without painting', () => {
    const { picture, drawingContext } = createContext();
    const selection = drawingContext.selection as Selection;
    selection.pixels = picture.getImageData(1, 0, 2, 2) as ImageData;
    selection.x = 2;

    action.execute(drawingContext);

    expect(picture.rows).toEqual(['rrrr', 'rrrr', 'rrrr']);
    expect(drawingContext.selection).toBeNull();
    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint: a pasted box is no step yet, and Del drops
  // it without one if the picture has not changed since the last step.
  test('records a step for a pasted box only if the picture has changed', () => {
    const { picture, drawingContext } = createContext();
    const selection = drawingContext.selection as Selection;
    selection.pixels = picture.getImageData(1, 0, 2, 2) as ImageData;
    selection.pasted = true;

    action.execute(drawingContext);

    expect(drawingContext.selection).toBeNull();
    expect(drawingContext.history?.commitIfChanged).toHaveBeenCalledTimes(1);
    expect(drawingContext.history?.commit).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: a drag of a pasted box with Shift leaves
  // a trail in the picture, which is a step, and Del is one more.
  test('records the trail of a pasted box and then a step of its own', () => {
    const { picture, drawingContext } = createContext();
    const selection = drawingContext.selection as Selection;
    selection.pixels = picture.getImageData(1, 0, 2, 2) as ImageData;
    selection.pasted = true;
    const commitIfChanged = jest.fn(() => true);
    Object.assign(drawingContext.history as object, { commitIfChanged });

    action.execute(drawingContext);

    expect(commitIfChanged).toHaveBeenCalledTimes(1);
    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint: the box that the other button has left
  // hidden goes as a step, which changes nothing that shows.
  test('records a step for a box whose pixels are hidden', () => {
    const { picture, drawingContext } = createContext();
    const selection = drawingContext.selection as Selection;
    selection.pixels = picture.getImageData(1, 0, 2, 2) as ImageData;
    selection.hidden = true;

    action.execute(drawingContext);

    expect(picture.rows).toEqual(['rrrr', 'rrrr', 'rrrr']);
    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(1);
    expect(drawingContext.history?.commitIfChanged).not.toHaveBeenCalled();
  });

  test('does nothing without a selection', () => {
    const { picture, drawingContext } = createContext();
    drawingContext.selection = null;

    action.execute(drawingContext);

    expect(picture.rows).toEqual(['rrrr', 'rrrr', 'rrrr']);
    expect(drawingContext.history?.commit).not.toHaveBeenCalled();
  });
});

describe('recordsEmptiedStep()', () => {
  // Measured in Windows 95 Paint: Del and Cut of an emptied box that is no
  // paste and Cut of an emptied paste record one step more, Del of an
  // emptied paste none.
  test.each<['paste' | 'box' | undefined, boolean, boolean]>([
    [undefined, false, false],
    [undefined, true, false],
    ['paste', false, false],
    ['paste', true, true],
    ['box', false, true],
    ['box', true, true],
  ])('emptied %s, cut %s: %s', (emptied, cut, records) => {
    expect(recordsEmptiedStep(emptied, cut)).toBe(records);
  });
});
