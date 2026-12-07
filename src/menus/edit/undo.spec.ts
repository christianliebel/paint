import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { Tool } from '../../models/tool';
import { UndoAction } from './undo';

function createContext(
  instance?: Tool,
  canUndo = true,
): {
  undo: jest.Mock;
  drawingContext: DrawingContext;
} {
  const undo = jest.fn();
  const drawingContext = {
    tool: { instance },
    history: { undo, canUndo: () => canUndo } as unknown as History,
  } as DrawingContext;
  return { undo, drawingContext };
}

describe('UndoAction', () => {
  test('undoes the last step', () => {
    const { undo, drawingContext } = createContext({});

    new UndoAction().execute(drawingContext);

    expect(undo).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95: Undo removes an open polygon and leaves the
  // picture as it is.
  test('discards a shape that is still being drawn instead', () => {
    const onCancel = jest.fn(() => true);
    const { undo, drawingContext } = createContext({ onCancel });

    new UndoAction().execute(drawingContext);

    expect(onCancel).toHaveBeenCalledWith(drawingContext);
    expect(undo).not.toHaveBeenCalled();
  });

  // Measured in Windows 95: Undo removes an unfinished curve and takes back
  // the last step as well. The same goes for a tool with nothing to discard.
  test('undoes the last step as well if the tool says so', () => {
    const onCancel = jest.fn(() => false);
    const { undo, drawingContext } = createContext({ onCancel });

    new UndoAction().execute(drawingContext);

    expect(onCancel).toHaveBeenCalledWith(drawingContext);
    expect(undo).toHaveBeenCalledTimes(1);
  });

  test.each<[string, Tool | undefined, boolean, boolean]>([
    ['there is a step to undo', undefined, true, true],
    ['there is nothing to undo', {}, false, false],
    [
      'a shape is being drawn in a picture without a step to undo',
      { isDrawing: () => true },
      false,
      true,
    ],
    [
      'the tool is not drawing and there is nothing to undo',
      { isDrawing: () => false },
      false,
      false,
    ],
  ])('can be executed if %s: %s', (_state, instance, canUndo, expected) => {
    const { drawingContext } = createContext(instance, canUndo);

    expect(new UndoAction().canExecute(drawingContext)).toBe(expected);
  });

  // The Select tool looks at the selected box of the drawing context.
  test('tells the tool which drawing context it asks about', () => {
    const isDrawing = jest.fn(() => true);
    const { drawingContext } = createContext({ isDrawing }, false);

    new UndoAction().canExecute(drawingContext);

    expect(isDrawing).toHaveBeenCalledWith(drawingContext);
  });

  test('cannot be executed without a drawing context', () => {
    expect(new UndoAction().canExecute()).toBe(false);
  });
});
