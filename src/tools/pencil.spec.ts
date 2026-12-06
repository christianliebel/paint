import { join } from 'node:path';
import {
  expectToStrokeLikeWindows95,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import type { ToolColor } from '../models/tool';
import { PencilTool } from './pencil';

// The second file holds strokes during which the plus or the minus key
// changes the size.
const strokes = readStrokes(join(__dirname, '__fixtures__'), [
  'win95-pencil.txt',
  'win95-pencil-keys.txt',
]);

describe('PencilTool', () => {
  let stage: ToolStage;

  beforeEach(() => {
    stage = new ToolStage(new PencilTool());
  });

  test.each(strokes)(
    'draws like Windows 95: size %i, pointer moved to %s',
    (...stroke) => {
      expectToStrokeLikeWindows95(
        new PencilTool(),
        stroke,
        (drawingContext, size) => {
          drawingContext.pencilSize = size;
        },
      );
    },
  );

  test('leaves a pixel where it is pressed', () => {
    stage.press([10, 5]);

    expect(stage.context.draw(9, 4, 3, 3)).toEqual(['...', '.#.', '...']);
  });

  test('draws in the color of the pressed button', () => {
    const secondaryButton: ToolColor = {
      stroke: { key: 'secondary', value: 'fill' },
      fill: { key: 'primary', value: 'stroke' },
    };

    stage.press([10, 5], secondaryButton);
    stage.moveTo([13, 6]);

    expect(stage.context.draw(10, 5, 4, 2)).toEqual(['oo..', '..oo']);
  });

  test('draws into the picture at once, without a preview', () => {
    stage.press([10, 5]);
    stage.moveTo([13, 6]);

    expect(stage.context.pixels.size).toBe(4);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('does not connect two strokes', () => {
    stage.drag([10, 5], [12, 5]);
    stage.drag([10, 8], [12, 8]);

    expect(stage.context.draw(10, 5, 3, 4)).toEqual([
      '###',
      '...',
      '...',
      '###',
    ]);
  });

  // Measured in Windows 95 Paint: the Pencil does not share the line width.
  test('does not draw with the line width', () => {
    stage.drawingContext.lineWidth = 5;

    stage.drag([10, 5], [12, 5]);

    expect(stage.context.pixels.size).toBe(3);
  });

  test('draws nothing without a canvas', () => {
    stage.drawingContext.context = null;

    stage.drag([10, 5], [13, 6]);

    expect(stage.context.pixels.size).toBe(0);
  });
});
