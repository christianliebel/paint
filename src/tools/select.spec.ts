import type { DrawingContext } from '../models/drawing-context';
import type { Selection } from '../models/selection';
import { ToolStage } from '../testing/win95-shapes';
import { SelectTool } from './select';

/**
 * A Select tool on a picture of 40 by 30 pixels. The preview that shows the
 * box while it is dragged only records that it was drawn and cleared.
 */
function createStage(): {
  stage: ToolStage;
  preview: { strokeRect: jest.Mock; clearRect: jest.Mock };
} {
  const stage = new ToolStage(new SelectTool());
  const preview = {
    canvas: stage.context.canvas,
    strokeRect: jest.fn(),
    clearRect: jest.fn(),
    setLineDash: jest.fn(),
  };
  stage.drawingContext.selection = null;
  stage.drawingContext.previewContext =
    preview as unknown as CanvasRenderingContext2D;
  return { stage, preview };
}

/**
 * Drags from the first position to the second one and returns what is
 * selected afterwards.
 */
function select(
  from: [number, number],
  to: [number, number],
): Selection | null {
  const { stage } = createStage();
  stage.drag(from, to);
  return stage.drawingContext.selection;
}

describe('SelectTool', () => {
  // Measured in Windows 95: both ends of the drag belong to the box.
  test.each<[string, [number, number], [number, number]]>([
    ['down and to the right', [10, 5], [16, 9]],
    ['up and to the left', [16, 9], [10, 5]],
    ['up and to the right', [10, 9], [16, 5]],
  ])('selects both ends of a drag %s', (_direction, from, to) => {
    expect(select(from, to)).toEqual({ x: 10, y: 5, width: 7, height: 5 });
  });

  // Measured in Windows 95: the box ends at the edge of the picture.
  test.each<[string, [number, number], [number, number], Selection]>([
    [
      'the lower right corner',
      [30, 20],
      [60, 50],
      { x: 30, y: 20, width: 10, height: 10 },
    ],
    [
      'the upper left corner',
      [5, 6],
      [-10, -10],
      { x: 0, y: 0, width: 6, height: 7 },
    ],
    [
      'the right edge',
      [30, 20],
      [40, 25],
      { x: 30, y: 20, width: 10, height: 6 },
    ],
  ])('holds a drag beyond %s at the edge', (_edge, from, to, box) => {
    expect(select(from, to)).toEqual(box);
  });

  // Measured in Windows 95.
  test.each<[string, [number, number], [number, number]]>([
    ['without a width', [10, 5], [10, 9]],
    ['without a height', [10, 5], [16, 5]],
    ['that does not move', [10, 5], [10, 5]],
    ['that leaves the picture from its last column', [39, 5], [60, 9]],
    ['that leaves the picture from its first row', [10, 0], [16, -9]],
  ])('selects nothing with a drag %s', (_drag, from, to) => {
    expect(select(from, to)).toBeNull();
  });

  test('shows the box while it is dragged, up to the edge', () => {
    const { stage, preview } = createStage();

    stage.press([30, 20]);
    stage.moveTo([60, 50]);

    expect(preview.strokeRect).toHaveBeenLastCalledWith(30.5, 20.5, 9, 9);
    expect(stage.statusBar).toMatchObject({
      coordinate: { x: 30, y: 20 },
      area: { width: 10, height: 10 },
    });
  });

  test('removes the box it has shown when the button is released', () => {
    const { stage, preview } = createStage();

    stage.press([10, 5]);
    stage.moveTo([16, 9]);
    preview.clearRect.mockClear();
    stage.release([16, 9]);

    expect(preview.clearRect).toHaveBeenCalledTimes(1);
    expect(stage.statusBar.area).toBeFalsy();
  });

  test('lets go of the box that was selected before with the next press', () => {
    const { stage } = createStage();
    stage.drag([10, 5], [16, 9]);

    stage.press([20, 20]);

    expect(stage.drawingContext.selection).toBeNull();
  });

  describe.each<[string, (context: DrawingContext) => boolean]>([
    ['finishes', (context) => new SelectTool().onFinish(context)],
    ['is cancelled', (context) => new SelectTool().onCancel(context)],
  ])('when it %s', (_event, act) => {
    // Undo goes on with the last step, and nothing is recorded as a step.
    test('lets go of the box and leaves the picture as it is', () => {
      const { stage } = createStage();
      stage.drag([10, 5], [16, 9]);
      delete stage.statusBar['drawing-context-changed'];

      expect(act(stage.drawingContext)).toBe(false);

      expect(stage.drawingContext.selection).toBeNull();
      // The canvas hears of it, so that the frame goes.
      expect(stage.statusBar['drawing-context-changed']).toBeTruthy();
    });

    test('does not report a change if nothing is selected', () => {
      const { stage } = createStage();

      expect(act(stage.drawingContext)).toBe(false);

      expect(stage.statusBar['drawing-context-changed']).toBeUndefined();
    });
  });
});
