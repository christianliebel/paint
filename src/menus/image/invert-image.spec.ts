import type { DrawingContext } from '../../models/drawing-context';
import type { Selection } from '../../models/selection';
import { InvertColorsAction } from './invert-image';

/**
 * A picture of 40 by 30 pixels, the areas that have been inverted in it and
 * how often the tool was told to finish its shape.
 */
function createContext(selection: Selection | null): {
  fillRect: jest.Mock;
  onFinish: jest.Mock;
  drawingContext: DrawingContext;
} {
  const fillRect = jest.fn();
  const getImageData = jest.fn((...box: number[]) => ({ box }));
  const onFinish = jest.fn(() => false);
  const drawingContext = {
    canvas: { width: 40, height: 30 },
    context: {
      fillRect,
      getImageData,
      fillStyle: '',
      globalCompositeOperation: '',
    },
    selection,
    history: { commit: jest.fn() },
    tool: { instance: { onFinish } },
  } as unknown as DrawingContext;
  return { fillRect, onFinish, drawingContext };
}

describe('InvertColorsAction', () => {
  const action = new InvertColorsAction();

  // Measured in Windows 95 Paint: a box only selected keeps the pixels it
  // held when it was selected as its own copy, see showCopy(), and a
  // second command does not change it.
  test('keeps the pixels of a box only selected from the first time', () => {
    const selection = { x: 10, y: 5, width: 2, height: 3 };
    const { drawingContext } = createContext(selection as unknown as Selection);

    action.execute(drawingContext);
    const { copy } = drawingContext.selection as Selection;
    action.execute(drawingContext);

    expect(copy).toEqual({ x: 10, y: 5, pixels: { box: [10, 5, 2, 3] } });
    expect(drawingContext.selection?.copy).toBe(copy);
    expect(drawingContext.selection?.before).not.toBe(copy);
  });

  // Measured in Windows 95 Paint: Invert Colors while the copy shows
  // changes the picture as a step, not the copy, and the picture shows
  // (twice).
  test('inverts the picture while the copy of the box shows', () => {
    const copy = { x: 10, y: 5, pixels: {} };
    const selection = { x: 10, y: 5, width: 2, height: 3, copy };
    const { drawingContext, fillRect } = createContext({
      ...selection,
      showsCopy: true,
    } as unknown as Selection);

    action.execute(drawingContext);

    expect(fillRect).toHaveBeenCalledWith(10, 5, 2, 3);
    expect(drawingContext.selection?.showsCopy).toBeUndefined();
    expect(drawingContext.selection?.copy).toBe(copy);
  });

  // The box is not part of the picture while it floats above it.
  test('inverts the pixels that a moved box carries along', () => {
    const pixels = { data: new Uint8ClampedArray([255, 0, 10, 255]) };
    const selection = { x: 10, y: 5, width: 1, height: 1, pixels };
    const { fillRect, drawingContext } = createContext(
      selection as unknown as Selection,
    );
    const dispatchEvent = jest.fn();
    drawingContext.element = {
      dispatchEvent,
    } as unknown as DrawingContext['element'];

    action.execute(drawingContext);

    expect([...pixels.data]).toEqual([0, 255, 245, 255]);
    expect(fillRect).not.toHaveBeenCalled();
    expect(drawingContext.history?.commit).not.toHaveBeenCalled();
    // The canvas shows the box anew.
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint at True Color: a stretched box and a
  // stretched area draw every inverted pixel.
  test.each([
    ['box', undefined],
    ['area', [{ x: 0, y: 0 }]],
  ])('ends the hiding of light pixels for a stretched %s', (_name, path) => {
    const pixels = { data: new Uint8ClampedArray([255, 0, 10, 255]) };
    const leftOutLight = {
      secondary: '#ffffff',
      light: true,
    };
    const selection = {
      x: 10,
      y: 5,
      width: 1,
      height: 1,
      pixels,
      path,
      leftOutLight,
    };
    const { drawingContext } = createContext(selection as unknown as Selection);

    action.execute(drawingContext);

    expect(drawingContext.selection?.leftOutLight).toBeUndefined();
  });

  // Not measured in black and white: a stretched area goes on leaving out
  // white, as before the readings in colors.
  test('keeps the hiding of white in black and white', () => {
    const pixels = { data: new Uint8ClampedArray([255, 0, 10, 255]) };
    const leftOutLight = { secondary: '#ffffff', light: false };
    const selection = {
      x: 10,
      y: 5,
      width: 1,
      height: 1,
      pixels,
      path: [],
      leftOutLight,
    };
    const { drawingContext } = createContext(selection as unknown as Selection);

    action.execute(drawingContext);

    expect(drawingContext.selection?.leftOutLight).toEqual(leftOutLight);
  });

  test('inverts the whole picture once the tool has finished its shape', () => {
    const { fillRect, onFinish, drawingContext } = createContext(null);

    action.execute(drawingContext);

    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(fillRect.mock.calls).toEqual([[0, 0, 40, 30]]);
    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(1);
  });

  // The Select tool would let go of the box if it were told to finish.
  // Measured in Windows 95 Paint: of an area of the Free-Form Select tool,
  // the whole box of the frame is inverted, also its pixels that are not
  // selected.
  test.each([
    ['box', undefined],
    ['box around an area', new Uint8Array(35)],
  ])('inverts only the selected %s and leaves it selected', (_name, mask) => {
    const selection: Selection = { x: 10, y: 5, width: 7, height: 5, mask };
    const { fillRect, onFinish, drawingContext } = createContext(selection);

    action.execute(drawingContext);

    expect(onFinish).not.toHaveBeenCalled();
    expect(fillRect.mock.calls).toEqual([[10, 5, 7, 5]]);
    expect(drawingContext.selection).toBe(selection);
    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(1);
    // The pixels before, for a copy that Ctrl leaves, see Selection.before.
    expect(selection.before).toEqual({
      x: 10,
      y: 5,
      pixels: { box: [10, 5, 7, 5] },
    });
  });
});
