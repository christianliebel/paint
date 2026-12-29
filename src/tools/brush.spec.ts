import { join } from 'node:path';
import type { BrushType } from '../models/brush';
import type { ToolColor } from '../models/tool';
import type { Win95Stroke } from '../testing/win95-shapes';
import {
  color,
  expectToStrokeLikeWindows95,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import { expectStepBoxes } from '../testing/step-box';
import { BrushTool } from './brush';

const types: BrushType[] = [
  'circle',
  'square',
  'forward-diagonal',
  'backward-diagonal',
];
// One file per shape of the brush. Some of the strokes change the size of the
// brush on the way, with the plus or the minus key.
const strokes = types.flatMap((type) =>
  readStrokes(join(__dirname, '__fixtures__'), [`win95-brush-${type}.txt`]).map(
    (stroke): [BrushType, ...Win95Stroke] => [type, ...stroke],
  ),
);

describe('BrushTool', () => {
  let stage: ToolStage;

  beforeEach(() => {
    stage = new ToolStage(new BrushTool());
    stage.drawingContext.brush = { type: 'square', size: 2 };
  });

  // Measured in Windows 95 Paint: the mark stays where it is while a
  // menu is open.
  test('keeps its mark in place while the menu bar is active', () => {
    expect(new BrushTool().keepsMarkInMenuMode()).toBe(true);
  });

  test.each(strokes)(
    'draws like Windows 95: %s brush of %i pixels, pointer moved to %s',
    (type, ...stroke) => {
      expectToStrokeLikeWindows95(
        new BrushTool(),
        stroke,
        (drawingContext, size) => {
          drawingContext.brush = { type, size };
        },
      );
    },
  );

  // Measured in Windows 95 Paint (2 of 2): with the round brush of four
  // pixels.
  test('changes the box around the stroke, twice the size wider on every side', () => {
    stage.drawingContext.brush = { type: 'circle', size: 4 };
    expectStepBoxes(stage, 8);
    stage.drawingContext.brush = { type: 'square', size: 2 };
    expectStepBoxes(stage, 4);
  });

  test('leaves the brush where it is pressed', () => {
    stage.press([10, 5]);

    expect(stage.context.draw(8, 3, 4, 4)).toEqual([
      '....',
      '.##.',
      '.##.',
      '....',
    ]);
  });

  test('draws in the color of the pressed button', () => {
    const secondaryButton: ToolColor = {
      stroke: { key: 'secondary', value: 'fill' },
      fill: { key: 'primary', value: 'stroke' },
    };

    stage.press([10, 5], secondaryButton);
    stage.moveTo([12, 5]);

    expect(stage.context.draw(9, 4, 4, 2)).toEqual(['oooo', 'oooo']);
  });

  test('draws into the picture at once, without a preview', () => {
    stage.press([10, 5]);
    stage.moveTo([12, 5]);

    expect(stage.context.pixels.size).toBe(8);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('does not connect two strokes', () => {
    stage.drag([10, 5], [12, 5]);
    stage.drag([10, 9], [12, 9]);

    expect(stage.context.draw(9, 4, 4, 6)).toEqual([
      '####',
      '####',
      '....',
      '....',
      '####',
      '####',
    ]);
  });

  test('shows the brush under the pointer while no button is held', () => {
    const { tool, drawingContext, previewContext } = stage;

    tool.onPointerHover?.(20, 9, drawingContext, color);
    tool.onPointerHover?.(10, 5, drawingContext, color);

    expect(previewContext.draw(8, 3, 4, 4)).toEqual([
      '....',
      '.##.',
      '.##.',
      '....',
    ]);
    expect(previewContext.pixels.size).toBe(4);
    expect(stage.context.pixels.size).toBe(0);
  });

  // Measured in Windows 95 Paint: the Brush draws the same strokes with and
  // without the Shift key.
  test('ignores the Shift key', () => {
    const held = new ToolStage(new BrushTool());
    const plain = new ToolStage(new BrushTool());
    held.drawingContext.shiftKey = true;

    for (const stage of [held, plain]) {
      stage.press([10, 5]);
      stage.moveTo([18, 6]);
      stage.moveTo([18, 14]);
    }

    expect(held.context.pixels).toEqual(plain.context.pixels);
  });

  test('draws nothing without a canvas', () => {
    const { tool, drawingContext } = stage;
    drawingContext.canvas = null;
    drawingContext.context = null;

    tool.onPointerHover?.(10, 5, drawingContext, color);
    stage.drag([10, 5], [12, 5]);

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });
});
