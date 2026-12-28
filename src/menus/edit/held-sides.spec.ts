import { cancelDrag } from '../../helpers/cancel-drag';
import { cancelDrawing, finishDrawing } from '../../helpers/finish-drawing';
import { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { Tool, ToolColor } from '../../models/tool';
import { Picture } from '../../testing/picture';
import { fillStyles } from '../../testing/win95-shapes';
import { CurveTool } from '../../tools/curve';
import { LineTool } from '../../tools/line';
import { PencilTool } from '../../tools/pencil';
import { PolygonTool } from '../../tools/polygon';
import { RedoAction } from './redo';
import { UndoAction } from './undo';

// Measured in Windows 95 Paint, every scene twice with the same pixels: the
// sides of an open polygon that Undo leaves on the screen, a later step over
// them, and a press of the Polygon, the Curve or the Line tool. Marks A, B
// and C are Pencil strokes; the polygon is (200,100) -> (300,100) ->
// (300,180), and Undo with the pointer over the picture leaves its sides
// (C goes). Each scene ends with Undo three times and Repeat three times.
// The pauses are those of the measuring scenes, in seconds.

/**
 * Draws the marks and the two sides, and leaves the sides by Undo.
 */
function leaveSides(s: Scene): void {
  s.use('Line');
  s.use('Pencil');
  [20, 50, 80].forEach((x) => s.drag(x, 10, 0, 20));
  s.use('Polygon');
  s.drag(200, 100, 100, 0);
  s.click(300, 180, 0.25, 0.5);
  s.key('Ctrl+Z', 0.7);
  s.read('sides left');
}

/**
 * Draws that many Pencil dots below the sides.
 */
function drawDots(s: Scene, count: number): void {
  s.use('Pencil');
  ['dot', 'second dot', 'third dot'].slice(0, count).forEach((label, i) => {
    s.click(250 + 20 * i, 230, 0.25, 0.4);
    s.read(label);
  });
}

/**
 * Draws a red Pencil stroke across the first side.
 */
function drawRedStroke(s: Scene): void {
  s.use('Pencil');
  s.primary('red');
  s.drag(250, 90, 0, 20);
  s.pause(0.3);
  s.primary('black');
  s.read('stroke');
}

/**
 * Presses the given tool below the sides and moves the pointer to the
 * right, the button still held.
 */
function pressAndMove(s: Scene, tool: string): void {
  s.use(tool);
  s.pointAt(150, 250);
  s.press();
  s.pause(0.4);
  s.read('press');
  s.moveBy(30, 0);
  s.pause(0.4);
  s.read('move');
}

/**
 * Presses the Polygon tool below the sides and releases the button without
 * a move.
 */
function clickPolygon(s: Scene): void {
  s.use('Polygon');
  s.pointAt(150, 250);
  s.press();
  s.pause(0.4);
  s.read('press');
  release(s);
}

function release(s: Scene): void {
  s.release();
  s.pause(0.5);
  s.read('release');
}

function escape(s: Scene, label = 'Esc'): void {
  s.key('Esc', 0.5);
  s.read(label);
}

/**
 * Releases the first side, sets a second corner and closes the polygon by
 * a double click.
 */
function closePolygon(s: Scene): void {
  release(s);
  s.click(180, 300, 0.25, 0.5);
  s.read('second corner');
  s.pointAt(150, 300);
  s.doubleClick();
  s.pause(0.6);
  s.read('double click');
}

function undoAndRepeat(s: Scene): void {
  [1, 2, 3].forEach((n) => {
    s.key('Ctrl+Z', 0.7);
    s.read(`Undo ${n}`);
  });
  [1, 2, 3].forEach((n) => {
    s.key('F4', 0.7);
    s.read(`Repeat ${n}`);
  });
}

/**
 * The first side, released, and Esc.
 */
function releaseAndEscape(s: Scene): void {
  pressAndMove(s, 'Polygon');
  release(s);
  escape(s);
}

const scenes: Record<string, (s: Scene) => void> = {
  'Esc during the press of the Polygon tool': (s) => {
    drawDots(s, 1);
    pressAndMove(s, 'Polygon');
    escape(s, 'Esc during the press');
    release(s);
  },
  'a press without a move, released': (s) => {
    drawDots(s, 1);
    clickPolygon(s);
    s.pause(1);
    s.read('a second later');
  },
  'a press without a move, then Esc': (s) => {
    drawDots(s, 1);
    clickPolygon(s);
    escape(s);
  },
  'a press without a move, then a click elsewhere': (s) => {
    drawDots(s, 1);
    clickPolygon(s);
    s.click(200, 300, 0.25, 0.5);
    s.read('click');
  },
  'Undo with the first side open': (s) => {
    drawDots(s, 1);
    pressAndMove(s, 'Polygon');
    release(s);
    s.key('Ctrl+Z', 0.7);
    s.read('Undo with the polygon open');
  },
  'the Line tool with the first side open': (s) => {
    drawDots(s, 1);
    pressAndMove(s, 'Polygon');
    release(s);
    s.use('Line');
    s.drag(150, 350, 60, 0);
    s.pause(0.4);
    s.read('line');
  },
  'a right click with the first side open': (s) => {
    drawDots(s, 1);
    pressAndMove(s, 'Polygon');
    release(s);
    s.pointAt(200, 300);
    s.rightClick();
    s.pause(0.5);
    s.read('right click');
  },
  'Esc twice with the first side open': (s) => {
    drawDots(s, 1);
    releaseAndEscape(s);
    escape(s, 'second Esc');
  },
  'two dots, then Esc with the first side open': (s) => {
    drawDots(s, 2);
    releaseAndEscape(s);
  },
  'two dots, then a closed polygon': (s) => {
    drawDots(s, 2);
    pressAndMove(s, 'Polygon');
    closePolygon(s);
  },
  'three dots, then Esc with the first side open': (s) => {
    drawDots(s, 3);
    releaseAndEscape(s);
  },
  'a red stroke across them, then Esc with the first side open': (s) => {
    drawRedStroke(s);
    releaseAndEscape(s);
  },
  'a red stroke at size 3 across them cancelled by Esc, then one 20 pixels to the right':
    (s) => {
      drawDots(s, 1);
      s.drawingContext.pencilSize = 3;
      s.use('Pencil');
      s.primary('red');
      s.pointAt(250, 90);
      s.press();
      s.moveBy(0, 20);
      s.key('Esc', 0.3);
      s.drag(270, 90, 0, 20);
      s.pause(0.3);
      s.primary('black');
      s.drawingContext.pencilSize = 1;
      s.read('stroke');
    },
  'a red stroke at size 3 across them before a step holds them': (s) => {
    s.drawingContext.pencilSize = 3;
    drawRedStroke(s);
    s.drawingContext.pencilSize = 1;
  },
  'a red stroke at size 3 across them': (s) => {
    drawDots(s, 1);
    s.drawingContext.pencilSize = 3;
    drawRedStroke(s);
    s.drawingContext.pencilSize = 1;
  },
  'a red stroke across them, then a closed polygon': (s) => {
    drawRedStroke(s);
    pressAndMove(s, 'Polygon');
    closePolygon(s);
  },
  'Esc with the first line of a curve': (s) => {
    drawDots(s, 1);
    pressAndMove(s, 'Curve');
    release(s);
    escape(s);
  },
  'a finished curve': (s) => {
    drawDots(s, 1);
    pressAndMove(s, 'Curve');
    release(s);
    s.click(165, 280, 0.25, 0.5);
    s.read('bend');
    s.click(165, 280, 0.25, 0.5);
    s.read('second bend');
  },
  'the Line tool': (s) => {
    drawDots(s, 1);
    pressAndMove(s, 'Line');
    release(s);
  },
};

/**
 * A scene that does not start with the sides: Flip horizontal of a wider
 * picture as the step over them.
 */
const flipScene =
  'Flip horizontal of a wider picture, then Esc with the first side open';

/**
 * The black pixels that the measuring scenes count in each box, and the red
 * ones in the box of the sides: per picture, the marks, the sides, the dots,
 * the new shape, the line, red, then the marks and the sides of the flipped
 * picture. A dash is a count not compared: the measured pictures that keep
 * the pointer show it there.
 */
const expected: Record<string, string> = {
  'Esc during the press of the Polygon tool': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    Esc during the press: 42 180 1 - 0 0 0 0
    release: 42 180 1 0 0 0 0 0
    Undo 1: 42 180 0 0 0 0 0 0
    Undo 2: 21 180 0 0 0 0 0 0
    Undo 3: 0 180 0 0 0 0 0 0
    Repeat 1: 21 180 0 0 0 0 0 0
    Repeat 2: 42 180 0 0 0 0 0 0
    Repeat 3: 42 180 1 0 0 0 0 0
  `,
  'a press without a move, released': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    release: 42 0 1 0 0 0 0 0
    a second later: 42 0 1 0 0 0 0 0
    Undo 1: 42 0 1 0 0 0 0 0
    Undo 2: 42 0 0 0 0 0 0 0
    Undo 3: 21 0 0 0 0 0 0 0
    Repeat 1: 42 0 0 0 0 0 0 0
    Repeat 2: 42 0 1 0 0 0 0 0
    Repeat 3: 42 0 1 0 0 0 0 0
  `,
  'a press without a move, then Esc': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    release: 42 0 1 0 0 0 0 0
    Esc: 42 0 1 0 0 0 0 0
    Undo 1: 42 0 1 0 0 0 0 0
    Undo 2: 42 0 0 0 0 0 0 0
    Undo 3: 21 0 0 0 0 0 0 0
    Repeat 1: 42 0 0 0 0 0 0 0
    Repeat 2: 42 0 1 0 0 0 0 0
    Repeat 3: 42 0 1 0 0 0 0 0
  `,
  'a press without a move, then a click elsewhere': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    release: 42 0 1 0 0 0 0 0
    click: 42 0 1 0 0 0 0 0
    Undo 1: 42 0 1 0 0 0 0 0
    Undo 2: 42 0 1 0 0 0 0 0
    Undo 3: 42 0 0 0 0 0 0 0
    Repeat 1: 42 0 1 0 0 0 0 0
    Repeat 2: 42 0 1 0 0 0 0 0
    Repeat 3: 42 0 1 0 0 0 0 0
  `,
  'Undo with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    release: 42 0 1 30 0 0 0 0
    Undo with the polygon open: 42 0 0 30 0 0 0 0
    Undo 1: 21 0 0 30 0 0 0 0
    Undo 2: 0 0 0 30 0 0 0 0
    Undo 3: 0 0 0 30 0 0 0 0
    Repeat 1: 21 0 0 30 0 0 0 0
    Repeat 2: 42 0 0 30 0 0 0 0
    Repeat 3: 42 0 1 30 0 0 0 0
  `,
  'the Line tool with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    release: 42 0 1 30 0 0 0 0
    line: 42 0 1 31 61 0 0 0
    Undo 1: 42 0 1 31 0 0 0 0
    Undo 2: 42 0 1 0 0 0 0 0
    Undo 3: 42 0 0 0 0 0 0 0
    Repeat 1: 42 0 1 0 0 0 0 0
    Repeat 2: 42 0 1 31 0 0 0 0
    Repeat 3: 42 0 1 31 61 0 0 0
  `,
  'a right click with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    release: 42 0 1 30 0 0 0 0
    right click: 42 0 1 0 0 0 0 0
    Undo 1: 42 0 0 0 0 0 0 0
    Undo 2: 21 0 0 0 0 0 0 0
    Undo 3: 0 0 0 0 0 0 0 0
    Repeat 1: 21 0 0 0 0 0 0 0
    Repeat 2: 42 0 0 0 0 0 0 0
    Repeat 3: 42 0 1 0 0 0 0 0
  `,
  'Esc twice with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    release: 42 0 1 30 0 0 0 0
    Esc: 42 180 1 0 0 0 0 0
    second Esc: 42 180 1 0 0 0 0 0
    Undo 1: 42 180 0 0 0 0 0 0
    Undo 2: 21 180 0 0 0 0 0 0
    Undo 3: 0 180 0 0 0 0 0 0
    Repeat 1: 21 180 0 0 0 0 0 0
    Repeat 2: 42 180 0 0 0 0 0 0
    Repeat 3: 42 180 1 0 0 0 0 0
  `,
  'two dots, then Esc with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    second dot: 42 180 2 0 0 0 0 0
    press: 42 0 2 - 0 0 0 0
    move: 42 0 2 - 0 0 0 0
    release: 42 0 2 30 0 0 0 0
    Esc: 42 180 2 0 0 0 0 0
    Undo 1: 42 180 1 0 0 0 0 0
    Undo 2: 42 180 0 0 0 0 0 0
    Undo 3: 21 180 0 0 0 0 0 0
    Repeat 1: 42 180 0 0 0 0 0 0
    Repeat 2: 42 180 1 0 0 0 0 0
    Repeat 3: 42 180 2 0 0 0 0 0
  `,
  'two dots, then a closed polygon': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    second dot: 42 180 2 0 0 0 0 0
    press: 42 0 2 - 0 0 0 0
    move: 42 0 2 - 0 0 0 0
    release: 42 0 2 30 0 0 0 0
    second corner: 42 0 2 80 0 0 0 0
    double click: 42 0 2 160 0 0 0 0
    Undo 1: 42 0 2 0 0 0 0 0
    Undo 2: 42 0 1 0 0 0 0 0
    Undo 3: 42 0 0 0 0 0 0 0
    Repeat 1: 42 0 1 0 0 0 0 0
    Repeat 2: 42 0 2 0 0 0 0 0
    Repeat 3: 42 0 2 160 0 0 0 0
  `,
  'three dots, then Esc with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    second dot: 42 180 2 0 0 0 0 0
    third dot: 42 180 3 0 0 0 0 0
    press: 42 0 3 - 0 0 0 0
    move: 42 0 3 - 0 0 0 0
    release: 42 0 3 30 0 0 0 0
    Esc: 42 180 3 0 0 0 0 0
    Undo 1: 42 180 2 0 0 0 0 0
    Undo 2: 42 180 1 0 0 0 0 0
    Undo 3: 42 180 0 0 0 0 0 0
    Repeat 1: 42 180 1 0 0 0 0 0
    Repeat 2: 42 180 2 0 0 0 0 0
    Repeat 3: 42 180 3 0 0 0 0 0
  `,
  'a red stroke across them, then Esc with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    stroke: 42 179 0 0 0 16 0 0
    press: 42 4 0 - 0 16 0 0
    move: 42 4 0 - 0 16 0 0
    release: 42 4 0 30 0 16 0 0
    Esc: 42 179 0 0 0 16 0 0
    Undo 1: 42 180 0 0 0 0 0 0
    Undo 2: 21 180 0 0 0 0 0 0
    Undo 3: 0 180 0 0 0 0 0 0
    Repeat 1: 21 180 0 0 0 0 0 0
    Repeat 2: 42 180 0 0 0 0 0 0
    Repeat 3: 42 179 0 0 0 16 0 0
  `,
  // Not measured: the cancelled stroke keeps nothing here.
  'a red stroke at size 3 across them cancelled by Esc, then one 20 pixels to the right': `
    sides left: 42 180 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    stroke: 42 177 1 0 0 49 0 0
    Undo 1: 42 178 1 0 0 33 0 0
    Undo 2: 42 178 0 0 0 33 0 0
    Undo 3: 21 178 0 0 0 33 0 0
    Repeat 1: 42 178 0 0 0 33 0 0
    Repeat 2: 42 178 1 0 0 33 0 0
    Repeat 3: 42 177 1 0 0 49 0 0
  `,
  // Measured in Windows 95 Paint with sides that a step holds and on a
  // picture without sides (2 of 2 each): the Undo leaves the same pixels of
  // the stroke. Not measured: sides that no step holds, as here.
  'a red stroke at size 3 across them before a step holds them': `
    sides left: 42 180 0 0 0 0 0 0
    stroke: 42 177 0 0 0 49 0 0
    Undo 1: 42 178 0 0 0 33 0 0
    Undo 2: 21 178 0 0 0 33 0 0
    Undo 3: 0 178 0 0 0 33 0 0
    Repeat 1: 21 178 0 0 0 33 0 0
    Repeat 2: 42 178 0 0 0 33 0 0
    Repeat 3: 42 177 0 0 0 49 0 0
  `,
  // Measured in Windows 95 Paint (2 of 2 each, 6 strokes): Undo leaves the
  // 44 red pixels beside the line of one pixel, 33 of them in the box of
  // the sides, and 2 of the 180 side pixels are red then.
  'a red stroke at size 3 across them': `
    sides left: 42 180 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    stroke: 42 177 1 0 0 49 0 0
    Undo 1: 42 178 1 0 0 33 0 0
    Undo 2: 42 178 0 0 0 33 0 0
    Undo 3: 21 178 0 0 0 33 0 0
    Repeat 1: 42 178 0 0 0 33 0 0
    Repeat 2: 42 178 1 0 0 33 0 0
    Repeat 3: 42 177 1 0 0 49 0 0
  `,
  'a red stroke across them, then a closed polygon': `
    sides left: 42 - 0 0 0 0 0 0
    stroke: 42 179 0 0 0 16 0 0
    press: 42 4 0 - 0 16 0 0
    move: 42 4 0 - 0 16 0 0
    release: 42 4 0 30 0 16 0 0
    second corner: 42 4 0 80 0 16 0 0
    double click: 42 4 0 160 0 16 0 0
    Undo 1: 42 4 0 0 0 16 0 0
    Undo 2: 42 5 0 0 0 0 0 0
    Undo 3: 21 5 0 0 0 0 0 0
    Repeat 1: 42 5 0 0 0 0 0 0
    Repeat 2: 42 4 0 0 0 16 0 0
    Repeat 3: 42 4 0 160 0 16 0 0
  `,
  'Flip horizontal of a wider picture, then Esc with the first side open': `
    sides left: 42 - 0 0 0 0 0 0
    flip: 0 0 0 0 0 0 42 180
    press: 0 0 0 - 0 0 42 180
    move: 0 0 0 - 0 0 42 180
    release: 0 0 0 30 0 0 42 180
    Esc: 0 0 0 0 0 0 42 180
    Undo 1: 42 180 0 0 0 0 0 0
    Undo 2: 21 180 0 0 0 0 0 0
    Undo 3: 0 180 0 0 0 0 0 0
    Repeat 1: 21 180 0 0 0 0 0 0
    Repeat 2: 42 180 0 0 0 0 0 0
    Repeat 3: 0 0 0 0 0 0 42 180
  `,
  'Esc with the first line of a curve': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    release: 42 0 1 30 0 0 0 0
    Esc: 42 180 1 0 0 0 0 0
    Undo 1: 42 180 0 0 0 0 0 0
    Undo 2: 21 180 0 0 0 0 0 0
    Undo 3: 0 180 0 0 0 0 0 0
    Repeat 1: 21 180 0 0 0 0 0 0
    Repeat 2: 42 180 0 0 0 0 0 0
    Repeat 3: 42 180 1 0 0 0 0 0
  `,
  'a finished curve': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    release: 42 0 1 30 0 0 0 0
    bend: 42 0 1 48 0 0 0 0
    second bend: 42 0 1 48 0 0 0 0
    Undo 1: 42 0 1 0 0 0 0 0
    Undo 2: 42 0 0 0 0 0 0 0
    Undo 3: 21 0 0 0 0 0 0 0
    Repeat 1: 42 0 0 0 0 0 0 0
    Repeat 2: 42 0 1 0 0 0 0 0
    Repeat 3: 42 0 1 48 0 0 0 0
  `,
  'the Line tool': `
    sides left: 42 - 0 0 0 0 0 0
    dot: 42 180 1 0 0 0 0 0
    press: 42 0 1 - 0 0 0 0
    move: 42 0 1 - 0 0 0 0
    release: 42 0 1 31 0 0 0 0
    Undo 1: 42 0 1 0 0 0 0 0
    Undo 2: 42 0 0 0 0 0 0 0
    Undo 3: 21 0 0 0 0 0 0 0
    Repeat 1: 42 0 0 0 0 0 0 0
    Repeat 2: 42 0 1 0 0 0 0 0
    Repeat 3: 42 0 1 31 0 0 0 0
  `,
};

/**
 * The boxes of the counts, left, top, right and bottom included.
 */
const boxes: [number, number, number, number][] = [
  [0, 0, 100, 40],
  [195, 95, 305, 185],
  [240, 225, 300, 235],
  [140, 240, 240, 320],
  [140, 340, 220, 360],
  [195, 95, 305, 185],
  [599, 0, 699, 40],
  [394, 95, 504, 185],
];

/**
 * The application as far as these scenes need it: the picture, what shows
 * above it, a history, the tools, Undo and Repeat, and the pointer and keys
 * as the canvas passes them on.
 */
class Scene {
  picture = new Picture(['.']);
  preview = new Picture([' ']);
  readonly element = { dispatchEvent: () => true, isPointerOverPicture: true };
  drawingContext = {} as DrawingContext;
  readonly readings: string[] = [];
  private time = 0;
  private at: [number, number] = [0, 0];
  private button: 'left' | 'right' | undefined;
  private readonly polygon = new PolygonTool(() => this.time);
  private readonly tools: Record<string, Tool> = {
    Pencil: new PencilTool(),
    Polygon: this.polygon,
    Curve: new CurveTool(),
    Line: new LineTool(),
  };

  constructor() {
    this.newPicture(400, 400);
  }

  newPicture(width: number, height: number): void {
    const white = Array<string>(height).fill('.'.repeat(width));
    this.picture = new Picture(white);
    this.preview = new Picture(white.map((row) => row.replace(/\./g, ' ')));
    this.drawingContext = {
      canvas: this.picture,
      context: this.picture,
      previewCanvas: {},
      previewContext: this.preview,
      element: this.element,
      tool: { instance: this.tools.Pencil },
      fillStyle: fillStyles.outline,
      lineWidth: 1,
      magnifierSize: 1,
      shiftKey: false,
      blackAndWhite: false,
      text: { active: false },
      document: { dirty: false },
      colors: { primary: '#000000', secondary: '#ffffff' },
      pencilSize: 1,
      selection: null,
    } as unknown as DrawingContext;
    this.drawingContext.history = new History(this.drawingContext);
    this.drawingContext.history.commit();
  }

  /**
   * Chooses the tool of the given name, which ends what the tool before
   * draws.
   */
  use(name: string): void {
    finishDrawing(this.drawingContext);
    this.drawingContext.tool.instance = this.tools[name];
  }

  primary(color: 'red' | 'black'): void {
    this.drawingContext.colors.primary =
      color === 'red' ? '#ff0000' : '#000000';
  }

  pause(seconds: number): void {
    this.time += seconds * 1000;
  }

  pointAt(x: number, y: number): void {
    this.at = [x, y];
  }

  moveBy(dx: number, dy: number): void {
    this.at = [this.at[0] + dx, this.at[1] + dy];
    this.tool?.onPointerMove?.(...this.at, this.drawingContext, this.color());
  }

  /**
   * Presses at the given place, moves the pointer by the given distance and
   * releases there.
   */
  drag(x: number, y: number, dx: number, dy: number): void {
    this.pointAt(x, y);
    this.press();
    this.moveBy(dx, dy);
    this.release();
  }

  /**
   * Presses at the given place, holds the button and releases it, then
   * waits; both times in seconds.
   */
  click(x: number, y: number, hold: number, after: number): void {
    this.pointAt(x, y);
    this.press();
    this.pause(hold);
    this.release();
    this.pause(after);
  }

  doubleClick(): void {
    this.press();
    this.release();
    this.pause(0.1);
    this.press();
    this.release();
  }

  rightClick(): void {
    this.press('right');
    this.release();
  }

  /**
   * Notes the counts of what shows under the given name.
   */
  read(label: string): void {
    this.readings.push(`${label}: ${this.count()}`);
  }

  private get tool(): Tool | undefined {
    return this.drawingContext.tool.instance;
  }

  private color(): ToolColor {
    const { primary, secondary } = this.drawingContext.colors;
    return this.button === 'right'
      ? {
          stroke: { key: 'secondary', value: secondary },
          fill: { key: 'primary', value: primary },
        }
      : {
          stroke: { key: 'primary', value: primary },
          fill: { key: 'secondary', value: secondary },
        };
  }

  press(button: 'left' | 'right' = 'left'): void {
    this.button = button;
    this.tool?.onPointerDown?.(...this.at, this.drawingContext, this.color());
  }

  /**
   * As the canvas does at a release: the tool tells whether it is a step,
   * and of which part of the picture.
   */
  release(): void {
    if (!this.button) {
      return;
    }
    const { tool, drawingContext } = this;
    const hasChanged = tool?.onPointerUp?.(
      ...this.at,
      drawingContext,
      this.color(),
    );
    this.button = undefined;
    if (hasChanged) {
      drawingContext.history?.commit(tool?.getStepBox?.());
    } else if (hasChanged !== false) {
      drawingContext.history?.commitIfChanged();
    }
  }

  /**
   * Presses the given key, then waits that many seconds.
   */
  key(key: string, after = 0): void {
    this.pressKey(key);
    this.pause(after);
  }

  private pressKey(key: string): void {
    const { drawingContext } = this;
    if (key === 'Esc' && this.button) {
      this.button = undefined;
      cancelDrag(this.tool, drawingContext, 'escape');
    } else if (key === 'Esc') {
      cancelDrawing(drawingContext);
    } else if (key === 'Ctrl+Z' || key === 'F4') {
      const action = key === 'Ctrl+Z' ? new UndoAction() : new RedoAction();
      if (action.canExecute(drawingContext)) {
        action.execute(drawingContext);
      }
    } else if (key === 'Ctrl+R') {
      // Image > Flip/Rotate ends what the tool draws when it is chosen.
      finishDrawing(drawingContext);
    } else if (key === 'Enter') {
      this.flipHorizontally();
    }
  }

  /**
   * Flips the whole picture horizontally as a step, as Image > Flip/Rotate
   * does with its first option.
   */
  private flipHorizontally(): void {
    const { width, height } = this.picture;
    const image = this.picture.getImageData(0, 0, width, height);
    const pixels = new Uint32Array(image.data.buffer);
    for (let y = 0; y < height; y++) {
      pixels.subarray(y * width, (y + 1) * width).reverse();
    }
    this.picture.putImageData(image, 0, 0);
    this.drawingContext.history?.commit();
  }

  /**
   * Counts the pixels in the boxes as the measuring scenes do, in what
   * shows: the picture with what is drawn above it.
   */
  private count(): string {
    const picture = this.picture.rows;
    const above = this.preview.rows;
    const at = (x: number, y: number): string =>
      above[y]?.[x] !== undefined && above[y][x] !== ' '
        ? above[y][x]
        : (picture[y]?.[x] ?? '');
    return boxes
      .map(([left, top, right, bottom], index) => {
        const symbol = index === 5 ? 'r' : '#';
        let count = 0;
        for (let y = top; y <= bottom; y++) {
          for (let x = left; x <= right; x++) {
            count += at(x, y) === symbol ? 1 : 0;
          }
        }
        return count;
      })
      .join(' ');
  }
}

/**
 * Plays the scene of the given name: the sides, the scene's own steps, then
 * Undo and Repeat.
 */
function play(name: string): string[] {
  const s = new Scene();
  if (name === flipScene) {
    s.newPicture(700, 400);
    s.pause(0.5);
    leaveSides(s);
    s.key('Ctrl+R', 1.2);
    s.key('Enter', 1);
    s.read('flip');
    releaseAndEscape(s);
  } else {
    leaveSides(s);
    scenes[name](s);
  }
  undoAndRepeat(s);
  return s.readings;
}

/**
 * The readings of the scene of the given name, one per line.
 */
function lines(name: string): string[] {
  return expected[name]
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

// Measured in Windows 95 Paint (2 of 2): the pixels that the Undo of the
// red stroke at size 3 leaves, and a press of the Polygon tool keeps them.
test('leaves the outer pixels of a stroke at size 3 in the picture at its Undo', () => {
  const s = new Scene();
  leaveSides(s);
  drawDots(s, 1);
  s.drawingContext.pencilSize = 3;
  drawRedStroke(s);
  s.drawingContext.pencilSize = 1;
  s.key('Ctrl+Z', 0.7);
  const red = (): string[] =>
    s.picture.rows.flatMap((row, y) =>
      [...row].flatMap((pixel, x) => (pixel === 'r' ? [`${x},${y}`] : [])),
    );
  const expected = ['250,89', '250,111'];
  for (let y = 90; y <= 110; y++) {
    expected.push(`249,${y}`, `251,${y}`);
  }

  expect(new Set(red())).toEqual(new Set(expected));
  s.use('Polygon');
  s.press();
  expect(new Set(red())).toEqual(new Set(expected));
});

/**
 * Returns the red pixels of the picture as runs down its columns, such as
 * `249:90-110` and `250:89`.
 */
function getRedRuns({ picture }: Scene): string {
  const { rows } = picture;
  const runs: string[] = [];
  for (let x = 0; x < picture.width; x++) {
    let start = -1;
    for (let y = 0; y <= rows.length; y++) {
      const isRed = y < rows.length && rows[y][x] === 'r';
      if (isRed && start < 0) {
        start = y;
      } else if (!isRed && start >= 0) {
        runs.push(start === y - 1 ? `${x}:${start}` : `${x}:${start}-${y - 1}`);
        start = -1;
      }
    }
  }
  return runs.join(' ');
}

/**
 * Draws a red stroke at size 3 from (290, 140) to the right by 20 pixels,
 * with the Shift key held.
 */
function drawShiftStroke(s: Scene): void {
  s.drawingContext.shiftKey = true;
  s.pointAt(290, 140);
  s.press();
  for (let i = 0; i < 10; i++) {
    s.moveBy(2, 0);
  }
  s.release();
  s.drawingContext.shiftKey = false;
}

const shiftRuns = [
  '289:140',
  ...Array.from({ length: 21 }, (_, i) => `${290 + i}:139 ${290 + i}:141`),
  '311:140',
].join(' ');

// Measured in Windows 95 Paint on a picture that never had sides, and with
// sides that a step holds (2 of 2 each): what the Undo of a red stroke
// from (250, 90) down to (250, 110), of a click and of a stroke kept
// straight by the Shift key leaves.
test.each<[string, number, (s: Scene) => void, string]>([
  ['a stroke at size 2', 2, (s) => s.drag(250, 90, 0, 20), '249:89-110 250:89'],
  [
    'a stroke at size 3',
    3,
    (s) => s.drag(250, 90, 0, 20),
    '249:90-110 250:89 250:111 251:90-110',
  ],
  [
    'a stroke at size 4',
    4,
    (s) => s.drag(250, 90, 0, 20),
    '248:89-110 249:88-111 250:88-89 250:111 251:89-110',
  ],
  [
    'a click at size 3',
    3,
    (s) => s.click(250, 100, 0.25, 0.4),
    '249:100 250:99 250:101 251:100',
  ],
  ['a Shift stroke at size 3', 3, drawShiftStroke, shiftRuns],
])(
  'leaves the outer pixels of %s in the picture at its Undo',
  (_, size, draw, left) => {
    const s = new Scene();
    s.use('Pencil');
    s.primary('red');
    s.drawingContext.pencilSize = size;
    draw(s);
    s.drawingContext.pencilSize = 1;
    s.key('Ctrl+Z', 0.7);

    expect(getRedRuns(s)).toBe(left);
  },
);

// Measured in Windows 95 Paint (2 of 2): the press of the Line tool wipes
// the sides, and the Undo of a red line of width 3 from (250, 90) down to
// (250, 110) gives back x 247 to 253 of the side.
test('gives back the part of the sides in the box of a line of width 3 at its Undo', () => {
  const s = new Scene();
  leaveSides(s);
  drawDots(s, 1);
  s.use('Line');
  s.primary('red');
  s.drawingContext.lineWidth = 3;
  s.drag(250, 90, 0, 20);
  s.pause(0.3);
  s.drawingContext.lineWidth = 1;
  s.key('Ctrl+Z', 0.7);

  expect(s.picture.rows[100].slice(240, 261)).toBe('.......#######.......');
});

test('keeps nothing of a stroke at size 3 whose release never came', () => {
  const s = new Scene();
  s.use('Pencil');
  s.primary('red');
  s.drawingContext.pencilSize = 3;
  s.pointAt(250, 90);
  s.press();
  s.moveBy(0, 20);
  s.drag(350, 90, 0, 20);
  s.drawingContext.pencilSize = 1;
  s.key('Ctrl+Z', 0.7);

  expect(getRedRuns(s)).toBe('349:90-110 350:89 350:111 351:90-110');
});

// Not measured: the stroke goes on, so that its release keeps its outer
// pixels as for any stroke.
test.each([
  ['File > New and opening a file discard', cancelDrawing],
  ['File > Save and Image > Invert Colors finish', finishDrawing],
])(
  'leaves the outer pixels of a stroke at size 3 whose drawing %s while its press is held',
  (_, end) => {
    const s = new Scene();
    s.use('Pencil');
    s.primary('red');
    s.drawingContext.pencilSize = 3;
    s.pointAt(350, 90);
    s.press();
    s.moveBy(0, 10);
    end(s.drawingContext);
    s.moveBy(0, 10);
    s.release();
    s.drawingContext.pencilSize = 1;
    s.key('Ctrl+Z', 0.7);

    expect(getRedRuns(s)).toBe('349:90-110 350:89 350:111 351:90-110');
  },
);

describe('sides that Undo left on the screen', () => {
  test.each(Object.keys(expected))('%s', (name) => {
    const readings = play(name);

    // A dash leaves the count as it is.
    const counts = readings.map((reading, index) => {
      const [label, values] = reading.split(': ');
      const want = lines(name)[index]?.split(': ')[1]?.split(' ') ?? [];
      const shown = values
        .split(' ')
        .map((count, column) => (want[column] === '-' ? '-' : count))
        .join(' ');
      return `${label}: ${shown}`;
    });
    expect(counts).toEqual(lines(name));
  });
});
