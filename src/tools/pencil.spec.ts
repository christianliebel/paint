import { join } from 'node:path';
import {
  expectToStrokeLikeWindows95,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import type { ToolColor } from '../models/tool';
import { expectStepBoxes } from '../testing/step-box';
import { PencilTool } from './pencil';

// The second file holds strokes during which the plus or the minus key
// changes the size, the third one strokes with the Shift key.
const strokes = readStrokes(join(__dirname, '__fixtures__'), [
  'win95-pencil.txt',
  'win95-pencil-keys.txt',
  'win95-pencil-shift.txt',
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

  // Measured in Windows 95 Paint: the plus key draws the last piece of the
  // stroke again. A stroke that the Shift key will lock stays where it is.
  test('does not lock a stroke to a direction before the pointer has moved', () => {
    stage.drawingContext.shiftKey = true;

    stage.press([10, 5]);
    stage.moveTo([10, 5]);
    stage.moveTo([10, 9]);

    expect(stage.context.draw(9, 5, 3, 5)).toEqual([
      '.#.',
      '.#.',
      '.#.',
      '.#.',
      '.#.',
    ]);
    expect(stage.context.pixels.size).toBe(5);
  });

  // The stroke is at 7, 7 when the pointer is at 9, -5. From there, the rule
  // of the lock would take it on to 9, 9 if the pointer counted as moved.
  test('does not take a locked stroke further when the size changes', () => {
    const plain = new ToolStage(new PencilTool());
    stage.drawingContext.shiftKey = true;
    stage.press([0, 0]);
    stage.moveTo([1, 1]);
    stage.moveTo([9, -5]);
    plain.press([0, 0]);
    plain.moveTo([1, 1]);
    plain.moveTo([7, 7]);

    // The canvas reports the position of the pointer again.
    stage.drawingContext.pencilSize = plain.drawingContext.pencilSize = 2;
    stage.moveTo([9, -5]);
    plain.moveTo([7, 7]);

    expect(stage.context.pixels).toEqual(plain.context.pixels);
    expect(stage.context.pixels.has('8,8')).toBe(false);
  });

  test('starts every stroke without a lock', () => {
    stage.drawingContext.shiftKey = true;
    stage.drag([10, 5], [16, 5]);

    stage.drag([10, 10], [10, 14]);

    expect(stage.context.draw(10, 10, 1, 5)).toEqual(['#', '#', '#', '#', '#']);
  });

  // Measured in Windows 95 Paint: a stroke (every scene twice) and clicks
  // (1 of 1) at size 1.
  test('changes the box around the stroke, twice the size wider on every side', () => {
    expectStepBoxes(stage, 2);
    stage.drawingContext.pencilSize = 3;
    expectStepBoxes(stage, 6);
  });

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
