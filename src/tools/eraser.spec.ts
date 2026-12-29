import { join } from 'node:path';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
import { palette, Picture } from '../testing/picture';
import {
  color,
  expectToStrokeLikeWindows95,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import { expectStepBoxes } from '../testing/step-box';
import { EraserTool } from './eraser';

const strokes = readStrokes(join(__dirname, '__fixtures__'), [
  'win95-eraser.txt',
]);

describe('EraserTool', () => {
  // Measured in Windows 95 Paint: the square stays where it is while a
  // menu is open.
  test('keeps its square in place while the menu bar is active', () => {
    expect(new EraserTool().keepsMarkInMenuMode()).toBe(true);
  });

  const primaryButton: ToolColor = {
    stroke: { key: 'primary', value: palette.r },
    fill: { key: 'secondary', value: palette.b },
  };
  const secondaryButton: ToolColor = {
    stroke: { key: 'secondary', value: palette.b },
    fill: { key: 'primary', value: palette.r },
  };

  /**
   * Drags an eraser of two pixels along the upper two rows of a picture, from
   * its second pixel to its sixth, and returns the picture.
   */
  function erase(button: ToolColor): string[] {
    const picture = new Picture(['rrrrrrrr', 'rgrgrgrg', 'gggggggg']);
    drag(picture, 2, [2, 1], [5, 1], button);
    return picture.rows;
  }

  /**
   * Presses the button with an eraser of the given size at the first position
   * and moves the pointer to the second one.
   */
  function drag(
    picture: Picture,
    eraserSize: number,
    from: [number, number],
    to: [number, number],
    button: ToolColor,
    blackAndWhite = false,
  ): void {
    const drawingContext = {
      context: picture,
      eraserSize,
      blackAndWhite,
    } as unknown as DrawingContext;
    const tool = new EraserTool();

    tool.onPointerDown(...from, drawingContext, button);
    tool.onPointerMove(...to, drawingContext);
  }

  test.each(strokes)(
    'erases like Windows 95: size %i, pointer moved to %s',
    (...stroke) => {
      expectToStrokeLikeWindows95(
        new EraserTool(),
        stroke,
        (drawingContext, size) => {
          drawingContext.eraserSize = size;
        },
      );
    },
  );

  // Measured in Windows 95 Paint with the size 8 (2 of 2, a click 1 of 1).
  test.each([8, 4])(
    'changes the box around the stroke, twice the size %i wider on every side',
    (size) => {
      const stage = new ToolStage(new EraserTool());
      stage.drawingContext.eraserSize = size;

      expectStepBoxes(stage, 2 * size);
    },
  );

  test('paints the secondary color with the primary button', () => {
    expect(erase(primaryButton)).toEqual(['rbbbbbrr', 'rbbbbbrg', 'gggggggg']);
  });

  // The Color Eraser.
  test('only replaces the primary color with the other button', () => {
    expect(erase(secondaryButton)).toEqual([
      'rbbbbbrr',
      'rgbgbgrg',
      'gggggggg',
    ]);
  });

  // An eraser of two pixels reaches one pixel beyond the top and the left of
  // the pointer.
  test('replaces colors up to the edge of the picture', () => {
    const picture = new Picture(['rrrrr', 'rrrrr', 'rrrrr']);

    drag(picture, 2, [0, 0], [2, 0], secondaryButton);

    expect(picture.rows).toEqual(['bbbrr', 'rrrrr', 'rrrrr']);
  });

  test('reads the picture along a diagonal stroke, not the whole box around it', () => {
    const size = 300;
    const picture = new Picture(new Array<string>(size).fill('r'.repeat(size)));

    drag(picture, 1, [0, 0], [size - 1, size - 1], secondaryButton);

    // Every row has one replaced pixel, on the diagonal.
    expect(picture.rows.map((row) => row.replace(/r/g, ''))).toEqual(
      new Array<string>(size).fill('b'),
    );
    expect(picture.rows.map((row) => row.indexOf('b'))).toEqual(
      Array.from({ length: size }, (_, index) => index),
    );
    expect(picture.pixelsRead).toBeLessThan((size * size) / 4);
  });

  // Pick Color and a loaded palette store their colors as "rgb(r g b)".
  test('replaces a color that Pick Color has chosen', () => {
    expect(
      erase({
        stroke: { key: 'secondary', value: 'rgb(0 0 255)' },
        fill: { key: 'primary', value: 'rgb(255 0 0)' },
      }),
    ).toEqual(['rbbbbbrr', 'rgbgbgrg', 'gggggggg']);
  });

  // Measured in Windows 95 Paint, in black and white: with black as the
  // primary and a pattern as the secondary color, the black pixels became
  // the pattern's (here the grey 212, whose second row is "..#...#.");
  // with a pattern as the primary and white as the secondary color, every
  // pixel of a stroke over an area of that pattern became white (here the
  // grey 82, whose first three rows these are).
  test.each([
    [
      '#000000',
      '#D4D4D4',
      ['########', '########', '########'],
      ['########', '#.#...##', '########'],
    ],
    [
      '#525252',
      '#FFFFFF',
      ['.#.#.#.#', '#.###.##', '.#.#.#.#'],
      ['.#.#.#.#', '#.....##', '.#.#.#.#'],
    ],
  ])(
    'replaces the pixels of the primary %s in black and white',
    (primary, secondary, before, after) => {
      const picture = new Picture(before);
      const button: ToolColor = {
        stroke: { key: 'secondary', value: secondary },
        fill: { key: 'primary', value: primary },
      };

      drag(picture, 1, [1, 1], [5, 1], button, true);

      expect(picture.rows).toEqual(after);
    },
  );

  test('erases in the picture at once, without a preview', () => {
    const stage = new ToolStage(new EraserTool());
    stage.drawingContext.eraserSize = 2;

    stage.drag([10, 5], [12, 5]);

    expect(stage.context.draw(9, 4, 4, 2)).toEqual(['oooo', 'oooo']);
    expect(stage.context.pixels.size).toBe(8);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  // Measured in Windows 95 Paint: the Eraser draws the same strokes with and
  // without the Shift key.
  test('ignores the Shift key', () => {
    const held = new ToolStage(new EraserTool());
    const plain = new ToolStage(new EraserTool());
    held.drawingContext.shiftKey = true;

    for (const stage of [held, plain]) {
      stage.drawingContext.eraserSize = 4;
      stage.press([10, 5]);
      stage.moveTo([18, 6]);
      stage.moveTo([18, 14]);
    }

    expect(held.context.pixels).toEqual(plain.context.pixels);
  });

  test('erases nothing without a canvas', () => {
    const stage = new ToolStage(new EraserTool());
    stage.drawingContext.context = null;

    stage.drag([10, 5], [12, 5]);

    expect(stage.context.pixels.size).toBe(0);
  });

  // Measured in Windows 95 Paint: the square begins half the eraser's size to
  // the upper left of the pointer. The canvas draws it, with an outline that
  // is one pixel of the screen wide however much the picture is enlarged.
  test('shows its square under the pointer, with the secondary color inside', () => {
    const stage = new ToolStage(new EraserTool());
    const { tool, drawingContext, previewContext } = stage;
    drawingContext.eraserSize = 4;

    tool.onPointerHover?.(20, 9, drawingContext, color);
    tool.onPointerHover?.(10, 5, drawingContext, color);

    expect(stage.statusBar['tool-cursor']).toEqual({
      x: 8,
      y: 3,
      size: 4,
      color: 'fill',
    });
    expect(previewContext.pixels.size).toBe(0);
  });

  test('shows nothing when the pointer is outside the picture', () => {
    const stage = new ToolStage(new EraserTool());
    const { tool, drawingContext } = stage;
    drawingContext.eraserSize = 4;

    tool.onPointerHover?.(10, 5, drawingContext, color);
    expect(stage.statusBar['tool-cursor']).toBeTruthy();

    tool.onPointerHover?.(-3, 5, drawingContext, color);
    expect(stage.statusBar['tool-cursor']).toBeFalsy();
  });

  describe('over sides of a polygon that Undo left on the screen', () => {
    /**
     * A stage whose history holds sides once a step is recorded over them,
     * if so given, and notes the boxes that take them off the screen.
     */
    function createSidesStage(isHeld: boolean): {
      stage: ToolStage;
      leaveOutPixels: jest.Mock;
    } {
      const stage = new ToolStage(new EraserTool());
      const leaveOutPixels = jest.fn();
      stage.drawingContext.eraserSize = 8;
      stage.drawingContext.canvas = {
        width: 500,
        height: 300,
      } as HTMLCanvasElement;
      stage.drawingContext.history = {
        hasHeldPixels: () => isHeld,
        leaveOutPixels,
      } as unknown as DrawingContext['history'];
      return { stage, leaveOutPixels };
    }

    // Measured in Windows 95 Paint (1 of 1): x 246 to 253 for the pointer at
    // x 250.
    test('takes held ones off the screen under its square while no button is down', () => {
      const { stage, leaveOutPixels } = createSidesStage(true);

      stage.tool.onPointerHover?.(250, 100, stage.drawingContext, color);

      expect(leaveOutPixels).toHaveBeenCalledWith({
        x: 246,
        y: 96,
        width: 8,
        height: 8,
      });
    });

    test('leaves them to the step of a stroke while a button is down', () => {
      const { stage, leaveOutPixels } = createSidesStage(true);
      const { tool, drawingContext } = stage;

      tool.onPointerDown?.(250, 60, drawingContext, primaryButton);
      tool.onPointerHover?.(250, 100, drawingContext, color);
      expect(leaveOutPixels).not.toHaveBeenCalled();
      tool.onPointerUp?.(250, 60, drawingContext, primaryButton);
      tool.onPointerHover?.(250, 100, drawingContext, color);
      expect(leaveOutPixels).toHaveBeenCalledTimes(1);
    });

    test('takes them off again after a cancelled stroke, which leaves Undo its step', () => {
      const { stage, leaveOutPixels } = createSidesStage(true);
      const { tool, drawingContext } = stage;

      tool.onPointerDown?.(250, 60, drawingContext, primaryButton);
      expect(tool.onCancel?.(drawingContext)).toBe(false);
      tool.onPointerHover?.(250, 100, drawingContext, color);

      expect(leaveOutPixels).toHaveBeenCalledTimes(1);
    });

    // Measured in Windows 95 Paint (2 of 2 each): nothing with the pointer
    // 1, 2, 4 or 8 pixels beyond the left, right or bottom edge.
    test.each([
      [-1, 150],
      [-8, 150],
      [500, 230],
      [507, 230],
      [300, 300],
      [300, 307],
      // The top edge (3 of 3, 1 to 7 pixels above it).
      [300, -1],
      [300, -7],
    ])(
      'leaves them with the pointer outside the picture at (%i, %i)',
      (x, y) => {
        const { stage, leaveOutPixels } = createSidesStage(true);

        stage.tool.onPointerHover?.(x, y, stage.drawingContext, color);

        expect(stage.statusBar['tool-cursor']).toBeFalsy();
        expect(leaveOutPixels).not.toHaveBeenCalled();
      },
    );

    // Measured in Windows 95 Paint (2 of 2 each): the square shows and
    // takes them off with the pointer on the pixel at the edge.
    test.each([
      [0, 152, { x: -4, y: 148, width: 8, height: 8 }],
      [499, 232, { x: 495, y: 228, width: 8, height: 8 }],
      [300, 299, { x: 296, y: 295, width: 8, height: 8 }],
      // The top edge (3 of 3).
      [300, 0, { x: 296, y: -4, width: 8, height: 8 }],
    ])(
      'takes them off with the pointer on the edge pixel (%i, %i)',
      (x, y, box) => {
        const { stage, leaveOutPixels } = createSidesStage(true);

        stage.tool.onPointerHover?.(x, y, stage.drawingContext, color);

        expect(stage.statusBar['tool-cursor']).toBeTruthy();
        expect(leaveOutPixels).toHaveBeenCalledWith(box);
      },
    );

    // Measured in Windows 95 Paint (2 of 2): at the edges of the picture.
    test('takes off ones that no step holds as well', () => {
      const { stage, leaveOutPixels } = createSidesStage(false);

      stage.tool.onPointerHover?.(0, 152, stage.drawingContext, color);

      expect(leaveOutPixels).toHaveBeenCalledWith({
        x: -4,
        y: 148,
        width: 8,
        height: 8,
      });
    });
  });

  // Measured in Windows 95 Paint with a click of the eraser. The sizes other
  // than 4, 6, 8 and 10 are set with the plus and the minus key of the numeric
  // keypad.
  test.each([
    [1, 0],
    [4, -2],
    [8, -4],
    [9, -4],
    [12, -6],
    [74, -37],
  ])(
    'covers a square of %i pixels that begins %i pixels from the pointer',
    (size, start) => {
      expect(new EraserTool().getFillRectArgs(20, 30, size)).toEqual([
        20 + start,
        30 + start,
        size,
        size,
      ]);
    },
  );
});
