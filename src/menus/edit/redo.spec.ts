import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { Tool } from '../../models/tool';
import { RedoAction } from './redo';

function createContext(instance?: Tool): {
  calls: string[];
  drawingContext: DrawingContext;
} {
  const calls: string[] = [];
  const drawingContext = {
    tool: { instance },
    history: {
      redo: () => calls.push('redo'),
      commit: () => calls.push('commit'),
      canRedo: () => true,
    } as unknown as History,
  } as DrawingContext;
  return { calls, drawingContext };
}

describe('RedoAction', () => {
  test('repeats the step that was undone', () => {
    const { calls, drawingContext } = createContext({});

    new RedoAction().execute(drawingContext);

    expect(calls).toEqual(['redo']);
  });

  // Measured in Windows 95: with an open polygon, Repeat closes the polygon
  // and does not bring back the step that was undone.
  test('finishes a shape that is still being drawn instead', () => {
    const { calls, drawingContext } = createContext({
      isDrawing: () => true,
      onFinish: () => {
        calls.push('finish');
        return true;
      },
    });

    new RedoAction().execute(drawingContext);

    expect(calls).toEqual(['finish', 'commit']);
  });

  test('repeats the step if the tool is not drawing', () => {
    const { calls, drawingContext } = createContext({ isDrawing: () => false });

    new RedoAction().execute(drawingContext);

    expect(calls).toEqual(['redo']);
  });

  test('can be executed if there is a step to repeat', () => {
    const { drawingContext } = createContext();

    expect(new RedoAction().canExecute(drawingContext)).toBe(true);
    expect(new RedoAction().canExecute()).toBe(false);
  });
});
