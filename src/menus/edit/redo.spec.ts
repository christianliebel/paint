import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { Tool } from '../../models/tool';
import { RedoAction } from './redo';

/**
 * A drawing context with an undone step to repeat. As in the real history,
 * recording a new step leaves nothing to repeat.
 */
function createContext(
  instance?: Tool,
  canRepeat = true,
): {
  calls: string[];
  drawingContext: DrawingContext;
} {
  const calls: string[] = [];
  let canRedo = canRepeat;
  const drawingContext = {
    tool: { instance },
    history: {
      redo: () => calls.push('redo'),
      commit: () => {
        calls.push('commit');
        canRedo = false;
      },
      canRedo: () => canRedo,
    } as unknown as History,
  } as DrawingContext;
  return { calls, drawingContext };
}

/**
 * A tool whose unfinished shape is finished as the given result says.
 */
function createTool(calls: string[], hasDrawn: boolean): Tool {
  return {
    onFinish: () => {
      calls.push('finish');
      return hasDrawn;
    },
  };
}

describe('RedoAction', () => {
  test('repeats the step that was undone', () => {
    const { calls, drawingContext } = createContext({});

    new RedoAction().execute(drawingContext);

    expect(calls).toEqual(['redo']);
  });

  // Measured in Windows 95: with an open polygon, Repeat closes the polygon
  // and does not bring back the step that was undone. An unfinished curve is
  // discarded, and the step comes back.
  test.each<[string, boolean, string[]]>([
    ['finishes a shape instead', true, ['finish', 'commit']],
    ['discards a shape and repeats the step', false, ['finish', 'redo']],
  ])('%s if finishing it draws: %s', (_name, hasDrawn, expected) => {
    const { calls, drawingContext } = createContext();
    drawingContext.tool.instance = createTool(calls, hasDrawn);

    new RedoAction().execute(drawingContext);

    expect(calls).toEqual(expected);
  });

  // Measured in Windows 95 Paint: with nothing to repeat, Repeat does
  // nothing, also to an open polygon.
  test('does nothing if there is no step to repeat', () => {
    const { calls, drawingContext } = createContext(undefined, false);
    drawingContext.tool.instance = createTool(calls, false);

    new RedoAction().execute(drawingContext);

    expect(calls).toEqual([]);
  });

  // An open polygon with the pointer over the picture stays on the screen,
  // and the step is repeated, see PolygonTool.onRepeat().
  test('lets a tool deal with its shape itself', () => {
    const { calls, drawingContext } = createContext();
    drawingContext.tool.instance = {
      ...createTool(calls, true),
      onRepeat: () => {
        calls.push('repeat');
        return true;
      },
    };

    new RedoAction().execute(drawingContext);

    expect(calls).toEqual(['repeat', 'redo']);
  });

  test('can be executed if there is a step to repeat', () => {
    const { drawingContext } = createContext();

    expect(new RedoAction().canExecute(drawingContext)).toBe(true);
    expect(new RedoAction().canExecute()).toBe(false);
  });

  test('does nothing without a drawing context', () => {
    expect(() => new RedoAction().execute()).not.toThrow();
  });
});
