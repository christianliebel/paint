import type { DrawingContext } from '../models/drawing-context';
import type { Tool } from '../models/tool';
import { cancelDrag } from './cancel-drag';

function createDrawingContext(): DrawingContext {
  return {
    previewContext: { clearRect: jest.fn(), canvas: { width: 4, height: 3 } },
    history: { revert: jest.fn() },
  } as unknown as DrawingContext;
}

describe('cancelDrag', () => {
  test('takes the picture back to its last step for a drawing tool', () => {
    const drawingContext = createDrawingContext();
    const tool: Tool = { onCancel: jest.fn() };

    cancelDrag(tool, drawingContext, 'other-button');

    expect(tool.onCancel).toHaveBeenCalledWith(drawingContext);
    expect(drawingContext.previewContext?.clearRect).toHaveBeenCalled();
    expect(drawingContext.history?.revert).toHaveBeenCalled();
  });

  test('does the same for a tool that leaves the drag to the canvas', () => {
    const drawingContext = createDrawingContext();
    const onDragCancel = jest.fn().mockReturnValue(false);
    const tool: Tool = { onDragCancel };

    cancelDrag(tool, drawingContext, 'escape');

    expect(onDragCancel).toHaveBeenCalledWith(drawingContext, 'escape', false);
    expect(drawingContext.history?.revert).toHaveBeenCalled();
  });

  test('leaves the picture to a tool that takes the drag back itself', () => {
    const drawingContext = createDrawingContext();
    const tool: Tool = {
      onDragCancel: jest.fn().mockReturnValue(true),
      onCancel: jest.fn(),
    };

    cancelDrag(tool, drawingContext, 'other-button');

    expect(tool.onDragCancel).toHaveBeenCalledWith(
      drawingContext,
      'other-button',
      false,
    );
    expect(tool.onCancel).not.toHaveBeenCalled();
    expect(drawingContext.history?.revert).not.toHaveBeenCalled();
  });

  test('tells the tool that the drag is taken away', () => {
    const drawingContext = createDrawingContext();
    const onDragCancel = jest.fn().mockReturnValue(true);

    cancelDrag({ onDragCancel }, drawingContext, 'escape', true);

    expect(onDragCancel).toHaveBeenCalledWith(drawingContext, 'escape', true);
  });
});
