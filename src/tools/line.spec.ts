import { join } from 'node:path';
import {
  expectToDragLikeWindows95WithShift,
  expectToReportDrag,
  expectToStrokeLikeWindows95,
  readShiftDrags,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import { createSidesHistory } from '../testing/sides-history';
import { LineTool } from './line';

const strokes = readStrokes(join(__dirname, '__fixtures__'), [
  'win95-line.txt',
  'win95-line-wide.txt',
]);

const shiftDrags = readShiftDrags(join(__dirname, '__fixtures__'), 'line');

describe('LineTool', () => {
  let stage: ToolStage;

  beforeEach(() => {
    stage = new ToolStage(new LineTool());
  });

  test.each(strokes)(
    'draws like Windows 95: line width %i, drag %s',
    (...stroke) => {
      expectToStrokeLikeWindows95(new LineTool(), stroke);
    },
  );

  test.each(shiftDrags)(
    'draws a %s dragged by %s with the Shift key like Windows 95: as if it ended at %s',
    (...drag) => {
      expectToDragLikeWindows95WithShift(new LineTool(), drag);
    },
  );

  // Measured in Windows 95 Paint: with Shift, a drag by 12 x 5 pixels becomes
  // a diagonal of 8 pixels, and the status bar shows the size of that line.
  test('shows a straight line and reports its size while the Shift key is held', () => {
    stage.drawingContext.shiftKey = true;

    stage.press([10, 5]);
    stage.moveTo([22, 10]);

    expect(stage.previewContext.draw(10, 5, 9, 9)).toEqual([
      '#........',
      '.#.......',
      '..#......',
      '...#.....',
      '....#....',
      '.....#...',
      '......#..',
      '.......#.',
      '........#',
    ]);
    expect(stage.previewContext.pixels.size).toBe(9);
    expect(stage.statusBar).toEqual({
      coordinate: { x: 10, y: 5 },
      area: { width: 9, height: 9 },
    });
  });

  // Measured in Windows 95 Paint: a key that is released before the button
  // does not count, a key that is pressed before the release does.
  test('looks at the Shift key again when the pointer is released', () => {
    stage.drawingContext.shiftKey = true;
    stage.press([10, 5]);
    stage.moveTo([13, 6]);
    stage.drawingContext.shiftKey = false;
    stage.release([13, 6]);
    expect(stage.context.draw(10, 5, 4, 2)).toEqual(['##..', '..##']);

    const pressed = new ToolStage(new LineTool());
    pressed.press([10, 5]);
    pressed.moveTo([13, 6]);
    pressed.drawingContext.shiftKey = true;
    pressed.release([13, 6]);
    expect(pressed.context.draw(10, 5, 4, 2)).toEqual(['####', '....']);
  });

  test('draws in the stroke color', () => {
    stage.drag([10, 5], [13, 6]);

    expect(stage.context.draw(10, 5, 4, 2)).toEqual(['##..', '..##']);
  });

  test('shows a preview while the pointer is moved', () => {
    stage.press([10, 5]);
    stage.moveTo([30, 20]);
    stage.moveTo([13, 6]);

    expect(stage.previewContext.draw(10, 5, 4, 2)).toEqual(['##..', '..##']);
    expect(stage.previewContext.pixels.size).toBe(4);
    expect(stage.context.pixels.size).toBe(0);
  });

  test('removes the preview when the line is drawn', () => {
    stage.drag([10, 5], [13, 6]);

    expect(stage.previewContext.pixels.size).toBe(0);
    expect(stage.context.pixels.size).toBe(4);
  });

  test('reports the start and the size of the drag', () => {
    expectToReportDrag(new LineTool());
  });

  test('draws nothing without a canvas', () => {
    stage.drawingContext.canvas = null;

    stage.drag([10, 5], [13, 6]);

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  describe('over sides that Undo left on the screen', () => {
    // Measured in Windows 95 Paint (2 of 2).
    test('wipes them at the release with the box of the line one pixel wider', () => {
      const { history, wipeLeftPixels } = createSidesHistory();
      stage.drawingContext.history = history;

      stage.drag([240, 80], [260, 120]);

      expect(wipeLeftPixels).toHaveBeenCalledTimes(1);
      expect(wipeLeftPixels).toHaveBeenCalledWith({
        x: 239,
        y: 79,
        width: 23,
        height: 43,
      });
    });

    test('makes them part of the picture when the line is cancelled', () => {
      const { history, wipeLeftPixels, keepLeftPixels } = createSidesHistory();
      stage.drawingContext.history = history;

      stage.press([240, 80]);
      stage.moveTo([260, 120]);
      stage.tool.onCancel?.(stage.drawingContext);
      stage.tool.onCancel?.(stage.drawingContext);

      expect(keepLeftPixels).toHaveBeenCalledTimes(1);
      expect(wipeLeftPixels).not.toHaveBeenCalled();
    });

    test('wipes nothing for a press that took none off the screen', () => {
      const { history, wipeLeftPixels } = createSidesHistory(false);
      stage.drawingContext.history = history;

      stage.drag([240, 80], [260, 120]);

      expect(wipeLeftPixels).not.toHaveBeenCalled();
    });
  });
});
