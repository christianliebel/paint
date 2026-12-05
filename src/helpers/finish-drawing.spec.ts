import type { DrawingContext } from '../models/drawing-context';
import type { Tool } from '../models/tool';
import { cancelDrawing, finishDrawing, isDrawing } from './finish-drawing';
import type { History } from './history';

function createContext(instance?: Tool): {
  commit: jest.Mock;
  drawingContext: DrawingContext;
} {
  const commit = jest.fn();
  const drawingContext = {
    tool: { instance },
    history: { commit } as unknown as History,
  } as DrawingContext;
  return { commit, drawingContext };
}

/**
 * Returns a context from before another tool was chosen. The canvas it refers
 * to works with the current context, in which the given tool is selected.
 */
function createOutdatedContext(instance: Tool): {
  commit: jest.Mock;
  current: DrawingContext;
  outdated: DrawingContext;
} {
  const { commit, drawingContext: current } = createContext(instance);
  const outdated = {
    tool: { instance: {} },
    history: current.history,
    element: { drawingContext: current },
  } as DrawingContext;
  return { commit, current, outdated };
}

describe('finishDrawing', () => {
  test('records a step if the tool has changed the picture', () => {
    const onFinish = jest.fn(() => true);
    const { commit, drawingContext } = createContext({ onFinish });

    finishDrawing(drawingContext);

    expect(onFinish).toHaveBeenCalledWith(drawingContext);
    expect(commit).toHaveBeenCalledTimes(1);
  });

  test('records nothing if the tool had nothing to finish', () => {
    const { commit, drawingContext } = createContext({
      onFinish: () => false,
    });

    finishDrawing(drawingContext);

    expect(commit).not.toHaveBeenCalled();
  });

  test.each<[string, Tool | undefined]>([
    ['a tool that never has anything to finish', {}],
    ['a tool that is not available', undefined],
  ])('does nothing for %s', (_tool, instance) => {
    const { commit, drawingContext } = createContext(instance);

    finishDrawing(drawingContext);

    expect(commit).not.toHaveBeenCalled();
  });

  // A file that is opened with the running application arrives with the
  // context from the start of the application.
  test('lets the tool finish that is selected now', () => {
    const onFinish = jest.fn(() => true);
    const { commit, current, outdated } = createOutdatedContext({ onFinish });

    finishDrawing(outdated);

    expect(onFinish).toHaveBeenCalledWith(current);
    expect(commit).toHaveBeenCalledTimes(1);
  });
});

describe('cancelDrawing', () => {
  test('lets the tool discard what it is drawing', () => {
    const onCancel = jest.fn(() => true);
    const { commit, drawingContext } = createContext({ onCancel });

    cancelDrawing(drawingContext);

    expect(onCancel).toHaveBeenCalledWith(drawingContext);
    expect(commit).not.toHaveBeenCalled();
  });

  test('does nothing for a tool that never has anything to discard', () => {
    const { drawingContext } = createContext({});

    expect(() => cancelDrawing(drawingContext)).not.toThrow();
  });

  // A shape may be started with another tool while a file is loading.
  test('lets the tool discard that is selected now', () => {
    const onCancel = jest.fn(() => true);
    const { current, outdated } = createOutdatedContext({ onCancel });

    cancelDrawing(outdated);

    expect(onCancel).toHaveBeenCalledWith(current);
  });
});

describe('isDrawing', () => {
  test.each<[string, Tool | undefined, boolean]>([
    ['a tool in the middle of a shape', { isDrawing: () => true }, true],
    ['a tool between two shapes', { isDrawing: () => false }, false],
    ['a tool that draws at once', {}, false],
    ['a tool that is not available', undefined, false],
  ])('tells whether a shape is open for %s', (_tool, instance, expected) => {
    const { drawingContext } = createContext(instance);

    expect(isDrawing(drawingContext)).toBe(expected);
  });

  test('asks the tool that is selected now', () => {
    const { outdated } = createOutdatedContext({ isDrawing: () => true });

    expect(isDrawing(outdated)).toBe(true);
  });
});
