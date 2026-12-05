import type { DrawingContext } from '../models/drawing-context';
import type { Tool } from '../models/tool';
import { finishDrawing } from './finish-drawing';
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
});
