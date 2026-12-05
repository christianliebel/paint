import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { Tool } from '../../models/tool';
import { UndoAction } from './undo';

function createContext(instance?: Tool): {
  undo: jest.Mock;
  drawingContext: DrawingContext;
} {
  const undo = jest.fn();
  const drawingContext = {
    tool: { instance },
    history: { undo, canUndo: () => true } as unknown as History,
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

  test('undoes the last step if the tool had nothing to discard', () => {
    const { undo, drawingContext } = createContext({ onCancel: () => false });

    new UndoAction().execute(drawingContext);

    expect(undo).toHaveBeenCalledTimes(1);
  });

  test('can be executed if there is a step to undo', () => {
    const { drawingContext } = createContext();

    expect(new UndoAction().canExecute(drawingContext)).toBe(true);
    expect(new UndoAction().canExecute()).toBe(false);
  });
});
