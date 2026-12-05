import { join } from 'node:path';
import {
  expectToReportDrag,
  expectToStrokeLikeWindows95,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import { LineTool } from './line';

const fixtureDirectory = join(__dirname, '__fixtures__');
const strokes = readStrokes(fixtureDirectory, [
  'win95-line.txt',
  'win95-line-wide.txt',
]);
// Long lines of several pixels that are almost vertical or almost diagonal
// differ from Windows 95 by a few pixels. The rule behind them is not known
// yet; once the tool follows it, these tests no longer fail and the drawings
// belong to the other strokes.
const openStrokes = readStrokes(fixtureDirectory, ['win95-line-wide-open.txt']);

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

  test.failing.each(openStrokes)(
    'does not draw like Windows 95 yet: line width %i, drag %s',
    (...stroke) => {
      expectToStrokeLikeWindows95(new LineTool(), stroke);
    },
  );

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
});
