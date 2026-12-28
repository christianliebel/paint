import { join } from 'node:path';
import {
  color,
  drawCurve,
  expectToDrawCurveLikeWindows95,
  parseCorners,
  readCurves,
  ToolStage,
} from '../testing/win95-shapes';
import type { ToolColor } from '../models/tool';
import { createSidesHistory } from '../testing/sides-history';
import { CurveTool } from './curve';

const curves = readCurves(join(__dirname, '__fixtures__'), ['win95-curve.txt']);

/**
 * The colors of the secondary mouse button.
 */
const secondary: ToolColor = {
  stroke: { key: 'secondary', value: 'fill' },
  fill: { key: 'primary', value: 'stroke' },
};

// The line of a curve and its two bends.
const line: [[number, number], [number, number]] = [
  [10, 5],
  [34, 12],
];
const bends: [number, number][] = [
  [14, 26],
  [30, -8],
];

describe('CurveTool', () => {
  let stage: ToolStage;

  beforeEach(() => {
    stage = new ToolStage(new CurveTool());
  });

  test.each(curves)(
    'draws like Windows 95: line width %i, points %s',
    (...curve) => {
      expectToDrawCurveLikeWindows95(new CurveTool(), curve);
    },
  );

  // Measured in Windows 95 Paint: each of these curves, set with the Shift
  // key held, came out like the curve after it without the key. The line runs
  // in the nearest of eight directions, the bends are where they were clicked.
  test.each([
    ['0,10;30,22;20,40;20,40', '0,10;30,10;20,40;20,40'],
    ['0,10;12,40;40,30;30,5', '0,10;0,40;40,30;30,5'],
  ])(
    'keeps the line straight while the Shift key is held, but not the bends: %s like %s',
    (points, straightPoints) => {
      const straight = new ToolStage(new CurveTool());
      stage.drawingContext.shiftKey = true;

      drawCurve(stage, parseCorners(points));
      drawCurve(straight, parseCorners(straightPoints));

      expect(stage.context.pixels).toEqual(straight.context.pixels);
      expect(stage.context.pixels.size).toBeGreaterThan(0);
    },
  );

  test('shows the straight line and reports its size while the Shift key is held', () => {
    const straight = new ToolStage(new CurveTool());
    stage.drawingContext.shiftKey = true;

    stage.press([0, 10]);
    stage.moveTo([30, 22]);
    straight.press([0, 10]);
    straight.moveTo([30, 10]);

    expect(stage.previewContext.pixels).toEqual(straight.previewContext.pixels);
    expect(stage.previewContext.pixels.size).toBeGreaterThan(0);
    expect(stage.statusBar).toEqual({
      coordinate: { x: 0, y: 10 },
      area: { width: 31, height: 1 },
    });
  });

  // Measured in Windows 95 Paint with the plus key of the numeric keypad: an
  // unfinished curve stays on the screen as it is when the line width
  // changes. The next press draws it with the new width.
  test('draws an unfinished curve with a new line width at the next press', () => {
    const wide = new ToolStage(new CurveTool());
    wide.drawingContext.lineWidth = 3;
    wide.drag(...line);
    wide.press(bends[0]);

    stage.drag(...line);
    const thin = stage.previewContext.pixels.size;
    stage.drawingContext.lineWidth = 3;
    stage.press(bends[0]);

    expect(stage.previewContext.pixels).toEqual(wide.previewContext.pixels);
    expect(stage.previewContext.pixels.size).toBeGreaterThan(2 * thin);
  });

  test.each<[string, number]>([
    ['the end of the line', 1],
    ['the first bend', 2],
    ['the second bend', 3],
  ])('shows %s at the pointer while it is dragged', (_point, index) => {
    const points = [...line, ...bends];
    // What the curve looks like once the point is set.
    const released = new ToolStage(new CurveTool());
    drawCurve(released, points.slice(0, index + 1));
    const expected = new Map([
      ...released.previewContext.pixels,
      ...released.context.pixels,
    ]);

    // The line is dragged from its start, a bend from anywhere.
    if (index > 1) {
      drawCurve(stage, points.slice(0, index));
    }
    stage.press(index > 1 ? [20, 20] : points[0]);
    stage.moveTo(points[index]);

    expect(expected.size).toBeGreaterThan(0);
    expect(stage.previewContext.pixels).toEqual(expected);
    expect(stage.context.pixels.size).toBe(0);
  });

  test('bends the curve as soon as the pointer is pressed', () => {
    const clicked = new ToolStage(new CurveTool());
    drawCurve(clicked, [...line, bends[0]]);

    stage.drag(...line);
    stage.press(bends[0]);

    expect(stage.previewContext.pixels).toEqual(clicked.previewContext.pixels);
  });

  test('changes the picture only when the second bend is set', () => {
    const releases = [
      stage.drag(...line),
      stage.context.pixels.size,
      stage.drag(bends[0], bends[0]),
      stage.context.pixels.size,
      stage.drag(bends[1], bends[1]),
      stage.context.pixels.size > 0,
    ];

    expect(releases).toEqual([false, 0, false, 0, true, true]);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  // Measured in Windows 95: three clicks on one pixel draw nothing, but Undo
  // takes that curve back before anything else, and a step that was undone
  // before cannot be repeated after it.
  test('counts a finished curve as a step even if it draws nothing', () => {
    const releases = [1, 2, 3].map(() => stage.drag([20, 20], [20, 20]));

    expect(releases).toEqual([false, false, true]);
    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test.each<[string, ToolColor[], string]>([
    ['primary', [secondary, secondary, color], 'stroke'],
    ['secondary', [color, color, secondary], 'fill'],
  ])(
    'draws the curve in the %s color if that button was pressed last',
    (_name, buttons, expected) => {
      const positions = [line[0], ...bends];
      const releases = [line[1], ...bends];
      const previews: string[][] = [];
      buttons.forEach((button, index) => {
        stage.press(positions[index], button);
        stage.moveTo(releases[index]);
        previews.push([...new Set(stage.previewContext.pixels.values())]);
        stage.release(releases[index]);
      });

      expect(previews).toEqual(buttons.map((button) => [button.stroke.value]));
      expect([...new Set(stage.context.pixels.values())]).toEqual([expected]);
    },
  );

  // Measured in Windows 95: during every drag, the status bar shows where the
  // line began and the size of the box from there to the pointer. The size
  // stays until the curve is finished.
  test('reports the start of the line and the size to the status bar', () => {
    const steps: [() => unknown, number, number][] = [
      [() => stage.press([100, 100]), 1, 1],
      [() => stage.moveTo([130, 120]), 31, 21],
      [() => stage.release([130, 120]), 31, 21],
      [() => stage.press([150, 160]), 51, 61],
      [() => stage.moveTo([110, 150]), 11, 51],
      [() => stage.release([110, 150]), 11, 51],
      [() => stage.press([90, 90]), -11, -11],
      [() => stage.moveTo([95, 60]), -6, -41],
    ];
    for (const [step, width, height] of steps) {
      step();

      expect(stage.statusBar.coordinate).toEqual({ x: 100, y: 100 });
      expect(stage.statusBar.area).toEqual({ width, height });
    }

    stage.release([95, 60]);

    expect(stage.statusBar.area).toBeFalsy();
  });

  // Measured in Windows 95: in a picture without a step to undo, Undo is not
  // available for an unfinished curve, which stays as it is.
  // The canvas passes on only some of the moves of a drag, so the last one
  // before the release may be missing.
  test('reports the size of a drag whose last move did not arrive', () => {
    stage.press([100, 100]);
    stage.release([130, 120]);

    expect(stage.statusBar.area).toEqual({ width: 31, height: 21 });

    stage.press([150, 160]);
    stage.release([110, 150]);

    expect(stage.statusBar.area).toEqual({ width: 11, height: 51 });
  });

  test('does not report an unfinished curve as a shape that is being drawn', () => {
    drawCurve(stage, [...line, bends[0]]);

    expect(stage.tool.isDrawing?.() ?? false).toBe(false);
  });

  // Measured in Windows 95: a curve that lacks a bend is discarded when
  // another tool is chosen and by the commands that finish an open polygon.
  // Undo and Repeat discard it and take their step as well.
  test.each<['onFinish' | 'onCancel', number]>([
    ['onFinish', 0],
    ['onFinish', 1],
    ['onCancel', 0],
    ['onCancel', 1],
  ])('%s discards a curve with %i bend(s)', (method, bendCount) => {
    drawCurve(stage, [...line, ...bends.slice(0, bendCount)]);

    const result = stage.tool[method]?.(stage.drawingContext);

    expect(result).toBe(false);
    expect(stage.previewContext.pixels.size).toBe(0);
    expect(stage.statusBar.area).toBeFalsy();
    // The next click does not bend the discarded curve.
    expect(stage.drag(bends[1], bends[1])).toBe(false);
    expect(stage.context.pixels.size).toBe(0);
  });

  test('starts a new curve after one has been discarded', () => {
    const fresh = new ToolStage(new CurveTool());
    fresh.drag(...line);

    stage.drag([0, 0], [5, 20]);
    stage.tool.onFinish?.(stage.drawingContext);
    stage.drag(...line);

    expect(stage.previewContext.pixels).toEqual(fresh.previewContext.pixels);
  });

  test('ignores the release of a drag during which the curve was discarded', () => {
    stage.drag(...line);
    stage.press(bends[0]);
    stage.tool.onCancel?.(stage.drawingContext);

    expect(stage.release(bends[0])).toBe(false);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('has nothing to finish or to discard without a curve', () => {
    expect(stage.tool.onFinish?.(stage.drawingContext)).toBe(false);
    expect(stage.tool.onCancel?.(stage.drawingContext)).toBe(false);
    expect(stage.statusBar).toEqual({});
  });

  describe('over sides that Undo left on the screen', () => {
    // Measured in Windows 95 Paint (1 of 1).
    test('wipes them when the curve is finished with the box of its points one pixel wider', () => {
      const { history, wipeLeftPixels } = createSidesHistory();
      stage.drawingContext.history = history;

      stage.drag([240, 80], [260, 120]);
      stage.drag([230, 105], [230, 105]);
      expect(wipeLeftPixels).not.toHaveBeenCalled();
      stage.drag([265, 95], [265, 95]);

      expect(wipeLeftPixels).toHaveBeenCalledWith({
        x: 229,
        y: 79,
        width: 38,
        height: 43,
      });
    });

    // Measured in Windows 95 Paint, once a dot has been recorded over the
    // sides: Esc (1 of 1), another tool (2 of 2).
    test.each<['onCancel' | 'onFinish']>([['onCancel'], ['onFinish']])(
      'makes them part of the picture when %s drops the curve after its line',
      (drop) => {
        const { history, wipeLeftPixels, keepLeftPixels } =
          createSidesHistory();
        stage.drawingContext.history = history;
        stage.drag([240, 80], [260, 120]);

        stage.tool[drop]?.(stage.drawingContext);

        expect(keepLeftPixels).toHaveBeenCalledTimes(1);
        expect(wipeLeftPixels).not.toHaveBeenCalled();
      },
    );

    // Measured in Windows 95 Paint (2 of 2).
    test('keeps them off the screen when a right click bends the line', () => {
      const { history, wipeLeftPixels, keepLeftPixels } = createSidesHistory();
      stage.drawingContext.history = history;
      stage.drag([240, 80], [260, 120]);

      stage.tool.onPointerDown?.(300, 300, stage.drawingContext, secondary);
      stage.tool.onPointerUp?.(300, 300, stage.drawingContext);

      expect(keepLeftPixels).not.toHaveBeenCalled();
      expect(wipeLeftPixels).not.toHaveBeenCalled();
    });
  });
});
