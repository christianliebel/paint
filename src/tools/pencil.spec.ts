import { join } from 'node:path';
import {
  expectToStrokeLikeWindows95,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import type { ToolColor } from '../models/tool';
import { PencilTool } from './pencil';

const strokes = readStrokes(join(__dirname, '__fixtures__'), [
  'win95-pencil.txt',
]);
// Strokes during which the plus or the minus key changes the size.
const resizedStrokes = readStrokes(join(__dirname, '__fixtures__'), [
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
      expectToStrokeLikeWindows95(new PencilTool(), stroke, 'pencilSize');
    },
  );

  test.each(resizedStrokes)(
    'draws like Windows 95 when its size changes on the way: size %i, %s',
    (size, steps, expected) => {
      let position: [number, number] = [0, 0];
      stage.drawingContext.pencilSize = size;

      stage.press(position);
      for (const step of steps.split('>')) {
        if (step === '+' || step === '-') {
          stage.drawingContext.pencilSize += step === '+' ? 1 : -1;
        } else {
          position = step.split('x').map(Number) as [number, number];
        }
        // The canvas reports the pointer's position again when the size
        // changes.
        stage.moveTo(position);
      }

      expect(new Set(stage.context.pixels.keys())).toEqual(new Set(expected));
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
