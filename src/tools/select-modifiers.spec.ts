import { cancelDrag } from '../helpers/cancel-drag';
import { showDialog } from '../helpers/dialog';
import { getImagePixels } from '../helpers/get-image-pixels';
import { History } from '../helpers/history';
import { pasteImage } from '../helpers/paste-image';
import { scaleSelection } from '../helpers/scale-selection';
import {
  chooseDrawOpaque,
  chooseSecondaryColor,
  getSelectionPixels,
  stampSelection,
} from '../helpers/selection';
import {
  forgetLeftOutline,
  getOutlineStrokes,
  getShownOutlines,
} from '../helpers/selection-outline';
import { ClearSelectionAction } from '../menus/edit/clear-selection';
import { RedoAction } from '../menus/edit/redo';
import { UndoAction } from '../menus/edit/undo';
import { FlipRotateAction } from '../menus/image/flip-rotate';
import { InvertColorsAction } from '../menus/image/invert-image';
import { StretchSkewAction } from '../menus/image/stretch-skew';
import type { MenuAction } from '../models/menu-action';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Size } from '../models/size';
import type { Tool, ToolColor } from '../models/tool';
import { parseRows, readFixture } from '../testing/fixtures';
import { palette, Picture } from '../testing/picture';
import { FreeFormSelectTool } from './free-form-select';
import { PencilTool } from './pencil';
import { SelectTool } from './select';

jest.mock('../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../helpers/get-image-pixels', () => ({ getImagePixels: jest.fn() }));
const showDialogMock = jest.mocked(showDialog);
const getImagePixelsMock = jest.mocked(getImagePixels);

/**
 * The symbols of the colors that the steps of a scene choose.
 */
const COLORS: Record<string, string> = {
  black: '#',
  white: '.',
  red: 'r',
  green: 'g',
  blue: 'b',
  yellow: 'y',
};

/**
 * A Select tool, or a Free-Form Select tool, on a white picture, with the
 * canvas around it as far as the scenes of win95-select-modifiers.txt need
 * it: the pointer, the buttons and the keys that are held, the history of the
 * picture, and the size the status bar shows.
 */
interface Scene {
  tool: SelectTool;
  picture: Picture;
  drawingContext: DrawingContext;
  element: { isPointerHeld: boolean };
  pointer: Point;
  keys: Set<string>;
  /**
   * Whether the left button is held, and whether its drag was cancelled.
   */
  held: boolean;
  cancelled: boolean;
  /**
   * The size of the box that the status bar shows, if any.
   */
  size?: string;
  /**
   * The pixels that Copy has put on the clipboard.
   */
  clipboard?: ImageData;
}

/**
 * The size of the picture of a scene, unless the scene gives another.
 */
const SCENE_SIZE: Size = { width: 300, height: 240 };

function createScene({ width, height }: Size = SCENE_SIZE): Scene {
  const picture = new Picture(
    Array.from({ length: height }, () => '.'.repeat(width)),
  );
  const preview = new Picture(
    Array.from({ length: height }, () => ' '.repeat(width)),
  );
  // The outline of a box that is being selected is not looked at here.
  Object.assign(preview, { setLineDash: jest.fn(), strokeRect: jest.fn() });
  const tool = new SelectTool();
  const element = {
    isPointerHeld: false,
    dispatchEvent: ({ type, detail }: CustomEvent<Size | undefined>) => {
      if (type === 'area') {
        scene.size = detail && `${detail.width}x${detail.height}`;
      }
      return true;
    },
  };
  const drawingContext = {
    canvas: picture,
    context: picture,
    previewCanvas: {},
    previewContext: preview,
    colors: { primary: palette['#'], secondary: palette['.'] },
    document: { dirty: false },
    drawOpaque: true,
    magnifierSize: 1,
    pencilSize: 1,
    selection: null,
    text: {},
    view: {},
    ctrlKey: false,
    shiftKey: false,
    boxPress: { shift: false },
    lastLift: {},
    tool: { instance: tool },
    element,
  } as unknown as DrawingContext;
  drawingContext.history = new History(drawingContext);
  drawingContext.history.commit();
  const scene: Scene = {
    tool,
    picture,
    drawingContext,
    element,
    pointer: { x: 0, y: 0 },
    keys: new Set(),
    held: false,
    cancelled: false,
  };
  return scene;
}

/**
 * Draws pixels of the primary color from the first point by the given
 * distance and records the step, as a release of the Line tool does. Only
 * straight and diagonal lines are needed.
 */
function drawLine(
  { drawingContext, picture }: Scene,
  x: number,
  y: number,
  dx: number,
  dy: number,
): void {
  picture.fillStyle = drawingContext.colors.primary;
  for (let index = 0; index <= Math.max(Math.abs(dx), Math.abs(dy)); index++) {
    picture.fillRect(
      x + index * Math.sign(dx),
      y + index * Math.sign(dy),
      1,
      1,
    );
  }
  drawingContext.history?.commit();
}

/**
 * A click of the Pencil where the pointer is, which the canvas records as a
 * step.
 */
function drawDot({ drawingContext, pointer }: Scene): void {
  const { primary, secondary } = drawingContext.colors;
  new PencilTool().onPointerDown(pointer.x, pointer.y, drawingContext, {
    stroke: { key: 'primary', value: primary },
    fill: { key: 'secondary', value: secondary },
  });
  drawingContext.history?.commitIfChanged();
}

/**
 * Copies the selected box, as Copy does: the pixels that the box floats
 * with, or those of the picture in it.
 */
function copy(scene: Scene): void {
  const pixels = getSelectionPixels(scene.drawingContext);
  scene.clipboard = pixels && {
    ...pixels,
    data: new Uint8ClampedArray(pixels.data),
  };
}

/**
 * Pastes what Copy has put on the clipboard, with Paste itself. Its image
 * would be read by drawing it on a canvas, which the tests do not have: the
 * pixels of the clipboard stand for it. The picture is not scrolled, so the
 * pasted box lies at the first pixel of the picture. Paste chooses the
 * Select tool that the app shares; the scenes paste with a Select tool of
 * their own chosen already, which they keep.
 */
async function paste({ clipboard, drawingContext }: Scene): Promise<void> {
  if (!clipboard) {
    return;
  }

  const { tool } = drawingContext;
  getImagePixelsMock.mockReturnValue({
    ...clipboard,
    data: new Uint8ClampedArray(clipboard.data),
  });
  await pasteImage(clipboard as unknown as ImageBitmap, drawingContext);
  drawingContext.tool = tool;
}

/**
 * Carries out the steps of a scene that are commands that take a while, see
 * win95-select-modifiers.txt: Paste, and the commands with a dialog, as if
 * the dialog was answered with OK. Returns whether the step was one of
 * them.
 */
async function runCommand(scene: Scene, step: string): Promise<boolean> {
  const { drawingContext } = scene;
  const [kind, value = ''] = step.split(':');
  if (step === 'key:ctrl-v') {
    await paste(scene);
    return true;
  }
  if (kind === 'flip') {
    showDialogMock.mockResolvedValue({ action: 'flip', param: value } as never);
    await new FlipRotateAction().execute(drawingContext);
    return true;
  }
  if (kind === 'rotate') {
    showDialogMock.mockResolvedValue({
      action: 'rotate',
      param: Number(value),
    } as never);
    await new FlipRotateAction().execute(drawingContext);
    return true;
  }
  if (kind === 'stretch' || kind === 'skew' || kind === 'skewv') {
    const [first, second] = value.split(',').map(Number);
    // A skew of the given degrees, or a stretch.
    const skew = { stretchHorizontal: true, percent: 100, degrees: first };
    const stretch = {
      stretchHorizontal: first !== 100,
      percent: first !== 100 ? first : second,
      degrees: 0,
    };
    showDialogMock.mockResolvedValue({
      ...(kind === 'stretch' ? stretch : skew),
      skewHorizontal: kind !== 'skewv',
    } as never);
    await new StretchSkewAction().execute(drawingContext);
    return true;
  }
  return false;
}

/**
 * Carries out all steps of a scene, see win95-select-modifiers.txt.
 */
function runAll(scene: Scene, steps: string[]): Promise<void> {
  return steps.reduce(async (before, step) => {
    await before;
    if (!(await runCommand(scene, step))) {
      runStep(scene, step);
    }
  }, Promise.resolve());
}

/**
 * Tells the tool which keys are held, as the canvas does with every event
 * of the pointer.
 */
function pointerArgs(scene: Scene): [number, number, DrawingContext] {
  const { drawingContext, keys, pointer } = scene;
  drawingContext.shiftKey = keys.has('shift');
  drawingContext.ctrlKey = keys.has('ctrl');
  return [pointer.x, pointer.y, drawingContext];
}

function moveTo(scene: Scene, x: number, y: number): void {
  scene.pointer = { x, y };
  if (scene.held && !scene.cancelled) {
    scene.tool.onPointerMove(...pointerArgs(scene));
  }
}

/**
 * Moves the pointer by the given distance. Measured in Windows 95 Paint: a
 * box that is moved with the Shift key held leaves a copy at every pixel of
 * such a move, so the mouse reports the positions on the way. Here, they are
 * one pixel apart, diagonally first.
 */
function moveBy(scene: Scene, dx: number, dy: number): void {
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  for (let step = 1; step <= steps; step++) {
    moveTo(
      scene,
      scene.pointer.x + (step <= Math.abs(dx) ? Math.sign(dx) : 0),
      scene.pointer.y + (step <= Math.abs(dy) ? Math.sign(dy) : 0),
    );
  }
}

function press(scene: Scene): void {
  scene.held = scene.element.isPointerHeld = true;
  scene.tool.onPointerDown(...pointerArgs(scene));
}

/**
 * Releases the left button. After a cancel, the tool does not hear of it.
 * Otherwise the release is a step if the tool says so or if the picture has
 * changed.
 */
function release(scene: Scene): void {
  const { drawingContext } = scene;
  scene.held = scene.element.isPointerHeld = false;
  if (scene.cancelled) {
    scene.cancelled = false;
    return;
  }

  const hasChanged = scene.tool.onPointerUp(...pointerArgs(scene));
  if (hasChanged) {
    drawingContext.history?.commit();
  } else if (hasChanged !== false) {
    drawingContext.history?.commitIfChanged();
  }
}

/**
 * Esc: while the button is held, it cancels the drag unless the tool keeps
 * it; otherwise it lets go of the box.
 */
function pressEsc(scene: Scene): void {
  const { drawingContext, keys, tool } = scene;
  // The canvas knows the tool by what every tool can do.
  const canvasTool: Tool = tool;
  if (scene.held) {
    const isKept = canvasTool.keepsDragOnEscape?.(keys.has('shift'));
    if (!scene.cancelled && !isKept) {
      cancelDrag(tool, drawingContext, 'escape');
      scene.cancelled = true;
    }
  } else if (tool.onFinish(drawingContext)) {
    drawingContext.history?.commit();
  }
}

/**
 * Chooses another tool, as the tool box does: the tool that was chosen lets
 * go of the box, and that is a step if it has changed the picture.
 */
function chooseTool(scene: Scene, tool?: SelectTool): void {
  const { drawingContext } = scene;
  if (drawingContext.tool.instance?.onFinish?.(drawingContext)) {
    drawingContext.history?.commit();
  }
  drawingContext.tool.instance = tool;
  if (tool) {
    scene.tool = tool;
  }
}

/**
 * Carries out a command of the menus, if it can be chosen.
 */
function choose(action: MenuAction, drawingContext: DrawingContext): void {
  if (action.canExecute?.(drawingContext) ?? true) {
    action.execute(drawingContext);
  }
}

/**
 * Carries out the steps of a scene that are keys, see
 * win95-select-modifiers.txt. Returns whether the step was one of them.
 */
function runKey(scene: Scene, step: string): boolean {
  const { drawingContext } = scene;
  switch (step) {
    case 'key:esc':
      pressEsc(scene);
      return true;
    case 'key:delete':
      new ClearSelectionAction().execute(drawingContext);
      return true;
    case 'key:ctrl-z':
      choose(new UndoAction(), drawingContext);
      return true;
    case 'key:f4':
      choose(new RedoAction(), drawingContext);
      return true;
    case 'key:ctrl-c':
      copy(scene);
      return true;
    case 'key:ctrl-pgdn':
    case 'key:ctrl-pgup': {
      // View > Large Size and Normal Size: the canvas lets go of the box as
      // when another tool is chosen.
      const { tool } = scene;
      if (drawingContext.selection && tool.onFinish(drawingContext)) {
        drawingContext.history?.commit();
      }
      return true;
    }
    case 'key:ctrl-x':
      // Cut: Copy, then Del.
      copy(scene);
      new ClearSelectionAction().execute(drawingContext, true);
      return true;
    case 'key:kp_add':
    case 'keydown:kp_add':
      scaleSelection(drawingContext, 1);
      return true;
    case 'key:kp_subtract':
    case 'keydown:kp_subtract':
      scaleSelection(drawingContext, -1);
      return true;
    case 'keyup:kp_add':
    case 'keyup:kp_subtract':
    case 'menu':
      // A menu that opens over the picture and closes again changes nothing.
      return true;
  }
  return false;
}

/**
 * Carries out a step of a scene, see win95-select-modifiers.txt.
 */
function runStep(scene: Scene, step: string): void {
  const { drawingContext, keys } = scene;
  const [kind, value = ''] = step.split(':');
  const [x, y, dx, dy] = value.split(',').map(Number);
  if (runKey(scene, step)) {
    return;
  }

  switch (`${kind}:${value}`) {
    case 'flag:shift':
      drawingContext.boxPress.shift = true;
      return;
    case 'down:':
      press(scene);
      return;
    case 'up:':
      release(scene);
      return;
    case 'click:':
      if (!drawingContext.tool.instance) {
        drawDot(scene);
        return;
      }
      press(scene);
      release(scene);
      return;
    case 'down:right':
      cancelDrag(scene.tool, drawingContext, 'other-button');
      scene.cancelled = true;
      return;
    case 'up:right':
      return;
    case 'scroll:right':
    case 'scroll:left':
      // The canvas hears of the scroll; the picture stays as it is.
      forgetLeftOutline(drawingContext);
      return;
    case 'tool:pencil':
      chooseTool(scene);
      return;
    case 'tool:select':
      chooseTool(scene, new SelectTool());
      return;
    case 'secondary:red':
    case 'secondary:yellow':
    case 'secondary:white':
      chooseSecondaryColor(drawingContext, palette[COLORS[value]]);
      return;
    case 'primary:black':
    case 'primary:red':
    case 'primary:green':
    case 'primary:blue':
      drawingContext.colors.primary = palette[COLORS[value]];
      return;
    case 'key:ctrl-i':
      new InvertColorsAction().execute(drawingContext);
      return;
    case 'tool:freeform':
      scene.tool = new FreeFormSelectTool();
      drawingContext.tool.instance = scene.tool;
      return;
    case 'option:transparent':
    case 'option:opaque':
      // As a click on the options box does.
      chooseDrawOpaque(drawingContext, value === 'opaque');
      return;
    case 'fill:blue':
      // The Fill tool fills the white picture, and its release is a step.
      scene.picture.fillStyle = palette.b;
      scene.picture.fillRect(0, 0, scene.picture.width, scene.picture.height);
      drawingContext.history?.commit();
      return;
  }

  switch (kind) {
    case 'secondary':
      // A color of the color box given by its value, as Edit Colors makes it.
      chooseSecondaryColor(drawingContext, `#${value}`);
      break;
    case 'keydown':
      keys.add(value);
      break;
    case 'keyup':
      keys.delete(value);
      break;
    case 'at':
      moveTo(scene, x, y);
      break;
    case 'move':
      moveBy(scene, x, y);
      break;
    case 'drag':
      moveTo(scene, x, y);
      press(scene);
      moveTo(scene, x + dx, y + dy);
      release(scene);
      break;
    case 'diag':
      drawLine(scene, x, y, dx - 1, dx - 1);
      break;
    case 'line':
      drawLine(scene, x, y, dx, dy);
      break;
    case 'jump':
      moveTo(scene, scene.pointer.x + x, scene.pointer.y + y);
      break;
    default:
      throw new Error(`Unknown step ${step}`);
  }
}

/**
 * Inverts the pixels of the rows that the outlines of the box invert where
 * they show, see getShownOutlines(): white and black take each other's
 * place, other colors become one that no symbol stands for.
 */
function showOutlines({ drawingContext, picture }: Scene): string[] {
  const rows = picture.rows.map((row) => [...row]);
  const inverted = new Set<string>();
  getShownOutlines(drawingContext.selection)
    .flatMap((box) => getOutlineStrokes(box, 1))
    .forEach(({ x, y, width, height }) => {
      for (let row = y; row < y + height; row++) {
        for (let column = x; column < x + width; column++) {
          const key = `${column},${row}`;
          if ((column + row) % 2 !== 0 && !inverted.delete(key)) {
            inverted.add(key);
          }
        }
      }
    });
  const opposite: Record<string, string> = { '.': '#', '#': '.' };
  inverted.forEach((key) => {
    const [column, row] = key.split(',').map(Number);
    const symbol = rows[row]?.[column];
    if (symbol) {
      rows[row][column] = opposite[symbol] ?? '?';
    }
  });
  return rows.map((row) => row.join(''));
}

/**
 * Returns the given part of the rows, with "?" wherever the expected rows
 * have it.
 */
function readPart(
  rows: string[],
  [left, top, width, height]: number[],
  expected: string[],
): string[] {
  return rows
    .slice(top, top + height)
    .map((row, y) =>
      [...row.slice(left, left + width)]
        .map((symbol, x) => (expected[y][x] === '?' ? '?' : symbol))
        .join(''),
    );
}

describe('SelectTool in scenes measured in Windows 95 Paint', () => {
  test.each(
    readFixture('win95-select-modifiers.txt').map(
      ([name, part, steps, rows]): [string, string, string, string[]] => [
        name,
        part,
        steps,
        parseRows(rows),
      ],
    ),
  )('acts like Windows 95: %s', async (_name, part, steps, expected) => {
    const scene = createScene();

    await runAll(scene, steps.split('|'));
    // A box that floats shows where it lies, unless its pixels are hidden.
    const { selection } = scene.drawingContext;
    if (selection?.pixels && !selection.hidden) {
      stampSelection(scene.drawingContext);
    }

    const box = part.split(',').map(Number);
    expect(readPart(showOutlines(scene), box, expected)).toEqual(expected);
  });
});

describe('SelectTool and the Edit menu in scenes measured in Windows 95 Paint', () => {
  test.each(readFixture('win95-select-edit-menu.txt'))(
    'offers Undo and Repeat like Windows 95: %s',
    async (_name, steps, states) => {
      const scene = createScene();
      const { drawingContext } = scene;
      const shown: string[] = [];

      await steps.split('|').reduce(async (before, step) => {
        await before;
        await runAll(scene, [step]);
        if (step === 'menu') {
          shown.push(
            (new UndoAction().canExecute(drawingContext) ? 'U' : '-') +
              (new RedoAction().canExecute(drawingContext) ? 'R' : '-'),
          );
        }
      }, Promise.resolve());

      expect(shown.join('/')).toBe(states);
    },
  );
});

describe('SelectTool and the Shift of the last press inside a box', () => {
  const BOX40 = ['diag:100,100,20', 'drag:100,100,39,29'];

  // Measured in Windows 95 Paint, see SelectTool.beginMove(): a press of
  // the left button inside the box writes it, and a cancel of the drag
  // takes that back; Esc with Shift held is no cancel.
  test.each<[string, string, boolean | 'kept']>([
    [
      'a Shift trail of a box only selected',
      'at:110,105|keydown:shift|down|move:20,0|up|keyup:shift',
      true,
    ],
    [
      'a Shift drag of a pasted box',
      'key:ctrl-c|key:ctrl-v|at:15,15|keydown:shift|down|move:20,0|up|keyup:shift',
      true,
    ],
    [
      'a Ctrl copy of a box only selected',
      'at:110,105|keydown:ctrl|down|move:20,0|up|keyup:ctrl',
      false,
    ],
    ['a move without a key', 'at:110,105|down|move:20,0|up', false],
    ['a click inside the box', 'at:110,105|click', false],
    ['a drag of a handle', 'at:140,115|down|move:10,0|up', 'kept'],
    [
      'a drag of a handle with Shift',
      'at:140,115|keydown:shift|down|move:10,0|up|keyup:shift',
      'kept',
    ],
    [
      'a drag of a handle with Ctrl',
      'at:140,115|keydown:ctrl|down|move:10,0|up|keyup:ctrl',
      'kept',
    ],
    [
      'a press with Ctrl and Shift',
      'at:110,105|keydown:ctrl|keydown:shift|down|move:20,0|up|keyup:shift|keyup:ctrl',
      false,
    ],
    [
      'a Shift press and Esc with Shift held',
      'at:110,105|keydown:shift|down|key:esc|up|keyup:shift',
      true,
    ],
    [
      'a Shift drag and Esc with Shift held',
      'at:110,105|keydown:shift|down|move:20,0|key:esc|up|keyup:shift',
      true,
    ],
    [
      'a Ctrl press cancelled by Esc',
      'at:110,105|keydown:ctrl|down|keyup:ctrl|key:esc|up',
      'kept',
    ],
    [
      'a Ctrl drag cancelled by Esc',
      'at:110,105|keydown:ctrl|down|move:20,0|keyup:ctrl|key:esc|up',
      'kept',
    ],
    [
      'a Shift drag of a pasted box cancelled by the right button',
      'key:ctrl-c|key:ctrl-v|at:15,15|keydown:shift|down|move:20,0|down:right|up:right|up|keyup:shift',
      'kept',
    ],
    [
      'a Shift drag of a box only selected cancelled by the right button',
      'at:110,105|keydown:shift|down|move:20,0|down:right|up:right|up|keyup:shift',
      'kept',
    ],
    [
      'a Shift drag cancelled by Esc after Shift was released',
      'at:110,105|keydown:shift|down|move:10,0|keyup:shift|move:10,0|key:esc|up',
      'kept',
    ],
    [
      'a Shift drag of a stretched box cancelled by the right button',
      'stretch:200,100|at:110,105|keydown:shift|down|move:20,0|down:right|up:right|up|keyup:shift',
      'kept',
    ],
    [
      'a new box drawn with Shift',
      'at:200,200|keydown:shift|down|move:30,20|up|keyup:shift',
      'kept',
    ],
    [
      'a new box drawn with Ctrl',
      'at:200,200|keydown:ctrl|down|move:30,20|up|keyup:ctrl',
      'kept',
    ],
    [
      'a drag of the Pencil with Ctrl',
      'tool:pencil|at:200,200|keydown:ctrl|down|move:20,0|up|keyup:ctrl',
      'kept',
    ],
    ['the Shift key alone', 'keydown:shift|keyup:shift', 'kept'],
    ['a click outside of the box', 'at:300,300|click', 'kept'],
    ['Undo', 'key:ctrl-z', 'kept'],
    [
      'the right button inside the box',
      'at:110,105|down:right|up:right',
      'kept',
    ],
    ['a change of the tool', 'tool:pencil|tool:select', 'kept'],
  ])('sets it after %s: %s', async (_case, steps, expected) => {
    const read = async (before: boolean): Promise<boolean> => {
      const scene = runSteps(BOX40);
      scene.drawingContext.boxPress.shift = before;
      await runAll(scene, steps.split('|'));
      return scene.drawingContext.boxPress.shift;
    };

    const after = [await read(false), await read(true)];

    expect(after).toEqual(
      expected === 'kept' ? [false, true] : [expected, expected],
    );
  });

  // Measured in Windows 95 Paint: with the Shift of the press before, a
  // press with Ctrl leaves a pasted box floating and drags it on its own;
  // without it, the paste is put down at the press.
  test.each([
    [false, '#'],
    [true, '.'],
  ])(
    'puts a paste down at a Ctrl press, Shift before: %s',
    async (before, left) => {
      const scene = runSteps(BOX40);
      scene.drawingContext.boxPress.shift = before;

      await runAll(scene, [
        'key:ctrl-c',
        'key:ctrl-v',
        'at:15,15',
        'keydown:ctrl',
        'down',
        'move:30,0',
        'move:30,0',
        'up',
        'keyup:ctrl',
      ]);

      expect(scene.picture.rows[0][0]).toBe(left);
    },
  );
});

describe('SelectTool and the press with a key in a row measured in Windows 95 Paint', () => {
  const PICTURE = [
    'secondary:yellow',
    'diag:100,100,20',
    'primary:red',
    'line:100,103,24,0',
    'primary:blue',
    'line:136,100,0,14',
    'primary:green',
    'line:120,126,19,0',
    'primary:black',
    'line:100,140,30,0',
  ];
  const KINDS: Record<string, string[]> = {
    'shift-drag': [
      'drag:100,100,39,29',
      'skew:20',
      'at:110,105',
      'keydown:shift',
      'down',
      'move:30,0',
      'move:30,0',
      'up',
      'keyup:shift',
      'at:300,300',
      'click',
      'key:ctrl-z',
    ],
    'ctrl-drag': [
      'drag:100,100,39,29',
      'key:ctrl-c',
      'key:ctrl-v',
      'at:15,15',
      'keydown:ctrl',
      'down',
      'move:30,0',
      'move:30,0',
      'up',
      'keyup:ctrl',
    ],
  };
  const movedDrag = (key: string): string[] => [
    'drag:100,100,39,29',
    'at:110,105',
    'down',
    'move:20,0',
    'up',
    'at:130,105',
    `keydown:${key}`,
    'down',
    'move:30,0',
    'move:30,0',
    'up',
    `keyup:${key}`,
    'at:300,300',
    'click',
    'key:ctrl-z',
  ];
  KINDS['moved-ctrl-drag'] = movedDrag('ctrl');
  KINDS['moved-shift-drag'] = movedDrag('shift');
  const PARTS: Record<string, number[]> = {
    u1: [100, 100, 40, 30],
    p0: [0, 0, 40, 30],
    u: [100, 100, 20, 30],
  };

  /**
   * The pixels of the given part of the picture that are not white.
   */
  function count({ picture }: Scene, [left, top, width, height]: number[]) {
    return picture.rows
      .slice(top, top + height)
      .map((row) => [...row.slice(left, left + width)])
      .flat()
      .filter((symbol) => symbol !== '.').length;
  }

  // Each line begins where the line before it ended: the Shift of the last
  // press inside a box carries over a new picture, and only a new start of
  // the application begins without it.
  test('puts the box down at the press like Windows 95', async () => {
    const lines = readFixture('win95-select-put-down.txt');
    const shown: string[] = [];
    await lines.reduce(async (before, [name, kind, steps, counts]) => {
      const shiftAtBoxPress = await before;
      if (kind === 'restart' || kind === 'run') {
        shown.push(`${name} ${counts}`);
        return false;
      }
      const scene = createScene();
      scene.drawingContext.boxPress.shift = shiftAtBoxPress;
      const given = steps === '-' ? [] : steps.split('|');
      await runAll(
        scene,
        kind === 'steps' ? given : [...PICTURE, ...given, ...KINDS[kind]],
      );
      const read =
        counts === '-'
          ? '-'
          : counts
              .split(',')
              .map((pair) => pair.split('=')[0])
              .map((part) => `${part}=${count(scene, PARTS[part])}`)
              .join(',');
      shown.push(`${name} ${read}`);
      return scene.drawingContext.boxPress.shift;
    }, Promise.resolve(false));

    expect(shown).toEqual(
      lines.map(([name, , , counts]) => `${name} ${counts}`),
    );
  });
});

/**
 * Runs the given steps in a new scene.
 */
function runSteps(steps: string[], scene = createScene()): Scene {
  steps.forEach((step) => runStep(scene, step));
  return scene;
}

/**
 * A box of 31 by 31 pixels at (100, 100) with its diagonal, selected.
 */
const BOX = ['diag:100,100,31', 'drag:100,100,30,30'];

describe('SelectTool with a key at the press of a box that floats', () => {
  // A box moved by 10 first, so that it floats, then held at (125, 115).
  // Measured in Windows 95 Paint: with the key held from the press on, the
  // box is drawn into the picture where it lies by the first move. Not
  // measured: a key released before the first move or pressed after the
  // press. The press counts for it as well here.
  const FLOATING = [...BOX, 'drag:115,115,10,0', 'at:125,115'];

  test.each([
    ['ctrl', true],
    ['shift', true],
  ])('counts %s released before the first move', (key, isStamped) => {
    const scene = runSteps([
      ...FLOATING,
      `keydown:${key}`,
      'down',
      `keyup:${key}`,
      'move:6,0',
      'up',
    ]);

    // The diagonal where the box floated before the move.
    expect(scene.picture.rows[100][110] === '#').toBe(isStamped);
  });

  test.each(['ctrl', 'shift'])(
    'does not count %s pressed after the press',
    (key) => {
      const scene = runSteps([
        ...FLOATING,
        'down',
        `keydown:${key}`,
        'move:6,0',
        'up',
      ]);

      expect(scene.picture.rows[100][110]).toBe('.');
    },
  );

  test('leaves the trail with Shift released before the first move', () => {
    const scene = runSteps([
      ...FLOATING,
      'keydown:shift',
      'down',
      'keyup:shift',
      'move:6,0',
      'up',
    ]);

    // The first pixel of the diagonal at every position on the way.
    expect(scene.picture.rows[100].slice(110, 117)).toBe('#######');
  });
});

describe('SelectTool with a drag that is cancelled before the first move', () => {
  // Measured in Windows 95 Paint: a press without a key or with Ctrl on a
  // box only selected, cancelled before the first move, takes back the
  // last step, see SelectTool.cancelCopy(): the line is gone, nothing is
  // selected, the first Undo changes nothing that shows, the second takes
  // back the step before. The Shift before stays as it was.
  test.each([
    ['without a key', 'key:esc', 'clear'],
    ['without a key', 'down:right', 'set'],
    ['with Ctrl', 'key:esc', 'set'],
    ['with Ctrl', 'down:right', 'clear'],
  ])(
    'takes back the last step %s, by %s, the Shift before %s',
    (key, cancel, before) => {
      const keys =
        key === 'with Ctrl' ? ['keydown:ctrl', 'keyup:ctrl'] : ['', ''];
      const scene = runSteps(
        [
          ...(before === 'set' ? ['flag:shift'] : []),
          ...BOX,
          'line:100,140,30,0',
          'at:115,115',
          keys[0],
          'down',
          cancel,
          'up',
          keys[1],
        ].filter(Boolean),
      );
      expect(scene.picture.rows[140][110]).toBe('.');
      expect(scene.drawingContext.selection).toBeNull();
      expect(scene.drawingContext.boxPress.shift).toBe(before === 'set');

      runStep(scene, 'key:ctrl-z');
      expect(scene.picture.rows[110][110]).toBe('#');
      runStep(scene, 'key:ctrl-z');
      expect(scene.picture.rows[110][110]).toBe('.');
    },
  );
});

describe('SelectTool with a drag with Ctrl cancelled after an Undo', () => {
  const LINES = [
    'primary:blue',
    'line:100,100,30,0',
    'primary:green',
    'line:100,110,30,0',
    'primary:red',
    'line:100,120,30,0',
    'primary:black',
    'key:ctrl-z',
    'drag:95,95,39,29',
  ];

  /**
   * The colors of the three lines and the states of Undo and Repeat.
   */
  function read({ drawingContext, picture }: Scene): string {
    const lines = [100, 110, 120].map((y) => picture.rows[y][110]).join('');
    const undo = new UndoAction().canExecute(drawingContext) ? 'U' : '-';
    const redo = new RedoAction().canExecute(drawingContext) ? 'R' : '-';
    return `${lines} ${undo}${redo}`;
  }

  // The cancel brings back the undone line as Repeat does, and the steps
  // afterwards are those after a Repeat. Measured in Windows 95 Paint, not
  // built: what Undo and Repeat give after it, see SelectTool.cancelCopy().
  test.each(['down:right|up:right|keyup:ctrl|up', 'keyup:ctrl|key:esc|up'])(
    'gives the steps of a Repeat after the cancel by %s',
    async (cancel) => {
      const scene = createScene();
      await runAll(scene, [
        ...LINES,
        'at:110,105',
        'keydown:ctrl',
        'down',
        'move:10,0',
        ...cancel.split('|'),
        'at:300,300',
        'click',
      ]);
      const keys = ['ctrl-z', 'ctrl-z', 'ctrl-z', 'f4', 'f4', 'f4'];
      const shown = [
        read(scene),
        ...keys.map((key) => {
          runStep(scene, `key:${key}`);
          return read(scene);
        }),
      ];

      expect(shown).toEqual([
        'bgr U-',
        'bg. UR',
        'b.. UR',
        '... -R',
        'b.. UR',
        'bg. UR',
        'bgr U-',
      ]);
    },
  );
});

describe('FreeFormSelectTool with the Shift key', () => {
  // Measured in Windows 95 Paint: Shift counts as it is at the press, as
  // for the Select tool. With the transparent option, the moved area does
  // not cover the diagonal where it was.
  function runTransparent(steps: string[]): Scene {
    const scene = createScene();
    chooseDrawOpaque(scene.drawingContext, false);
    return runSteps(steps, scene);
  }

  const AREA = [
    'diag:100,100,31',
    'tool:freeform',
    'at:90,90',
    'down',
    'move:50,0',
    'move:0,50',
    'move:-50,0',
    'up',
    'at:115,115',
  ];

  test('leaves no trail with Shift pressed after the press', () => {
    const scene = runTransparent([
      ...AREA,
      'down',
      'keydown:shift',
      'move:6,0',
      'up',
      'key:esc',
    ]);

    expect(scene.picture.rows[100].slice(100, 107)).toBe('......#');
  });

  // Either key held at the press and released before the first move: the
  // trail of Shift, the copy of Ctrl.
  test.each([
    ['shift', '#######'],
    ['ctrl', '#.....#'],
  ])('counts %s released before the first move', (key, row) => {
    const scene = runTransparent([
      ...AREA,
      `keydown:${key}`,
      'down',
      `keyup:${key}`,
      'move:6,0',
      'up',
      'key:esc',
    ]);

    expect(scene.picture.rows[100].slice(100, 107)).toBe(row);
  });
});

describe('SelectTool with a key at the press of a skewed box', () => {
  const SKEWED = [
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
    'skew:20',
  ];

  /**
   * Drags the skewed box with the given key, lets it go of and undoes three
   * times; returns whether the line drawn before the skew is still there.
   */
  async function keepsLine(
    steps: string[],
    shiftBefore = false,
  ): Promise<boolean> {
    const scene = createScene();
    scene.drawingContext.boxPress.shift = shiftBefore;
    await runAll(scene, [
      ...SKEWED,
      ...steps,
      'at:300,300',
      'click',
      'key:ctrl-z',
      'key:ctrl-z',
      'key:ctrl-z',
    ]);
    return scene.picture.rows[140][110] === '#';
  }

  const drag = (key: string): string[] => [
    'at:120,115',
    `keydown:${key}`,
    'down',
    'move:20,0',
    'up',
    `keyup:${key}`,
  ];

  // Measured in Windows 95 Paint, see SelectTool.beginMove(), with the
  // Shift before as it was at the skew and at the press: put down, the
  // third Undo changes nothing that shows; not put down, the third Undo
  // takes back the line, with Ctrl and with Shift.
  test.each([
    ['Shift', 'clear', drag('shift'), false, true],
    ['Shift', 'set', drag('shift'), true, false],
    ['Ctrl', 'set', drag('ctrl'), true, false],
    ['Ctrl', 'clear', drag('ctrl'), false, true],
  ])(
    'records the steps with %s, the Shift before %s',
    async (_key, _before, steps, shiftBefore, kept) => {
      expect(await keepsLine(steps, shiftBefore)).toBe(kept);
    },
  );

  // A move without a key in between: the box is no longer lifted without a
  // step, and the Shift drag afterwards records no step more.
  test('is no longer lifted without a step after a move without a key', async () => {
    const scene = createScene();
    scene.drawingContext.boxPress.shift = true;
    await runAll(scene, [...SKEWED, 'at:120,115', 'down', 'move:5,0']);
    expect(scene.drawingContext.selection?.liftedWithoutStep).toBeUndefined();
    expect(
      await keepsLine(
        ['at:125,115', 'down', 'move:5,0', 'up', ...drag('shift')],
        true,
      ),
    ).toBe(false);
  });
});

describe('FreeFormSelectTool with a key at the press of a stretched area', () => {
  // Measured in Windows 95 Paint, see SelectTool.beginMove(): an area
  // stretched horizontally and put down by a press with Ctrl or Shift
  // records one step more; the third Undo after it is let go of changes
  // nothing that shows, and the line drawn before stays.
  test.each(['ctrl', 'shift'])('records the step more with %s', async (key) => {
    const scene = createScene();
    await runAll(scene, [
      'secondary:yellow',
      'line:100,140,30,0',
      'tool:freeform',
      'at:98,98',
      'down',
      'move:46,0',
      'move:0,34',
      'move:-46,0',
      'move:0,-34',
      'up',
      'stretch:200,100',
      'at:110,105',
      `keydown:${key}`,
      'down',
      'move:30,0',
      'up',
      `keyup:${key}`,
      'at:300,300',
      'click',
      'key:ctrl-z',
      'key:ctrl-z',
      'key:ctrl-z',
    ]);
    expect(scene.picture.rows[140][110]).toBe('#');
  });
});

describe('SelectTool and a drag with a key that is cancelled', () => {
  const PICTURE = [
    'secondary:yellow',
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
  ];
  const CHANGES: Record<string, string[]> = {
    stretched: ['stretch:200,100'],
    skewed: ['skew:20'],
    pasted: ['key:ctrl-c', 'key:ctrl-v'],
  };
  const CANCELS: Record<string, string[]> = {
    'Esc with Shift held': ['key:esc', 'up', 'keyup:shift'],
    'Esc after Ctrl': ['keyup:ctrl', 'key:esc', 'up'],
    'the other button': ['down:right', 'up:right', 'up'],
  };

  /**
   * Drags the changed box 20 right with the key and cancels; returns what
   * is selected afterwards, the Shift before afterwards, and for the
   * release and each of three Undo whether the line drawn last before the
   * box was changed shows.
   */
  async function cancelled(
    change: string,
    key: 'shift' | 'ctrl',
    cancel: string,
    before: boolean,
  ): Promise<string> {
    const scene = createScene();
    await runAll(scene, [...PICTURE, ...CHANGES[change]]);
    scene.drawingContext.boxPress.shift = before;
    const at = change === 'pasted' ? 'at:15,15' : 'at:110,105';
    await runAll(scene, [at, `keydown:${key}`, 'down', 'move:20,0']);
    await runAll(scene, [...CANCELS[cancel], `keyup:${key}`]);
    const { drawingContext } = scene;
    const shown = [drawingContext.selection ? 'selected' : 'none'];
    shown.push(drawingContext.boxPress.shift ? 'set' : 'clear');
    const line = (): string =>
      scene.picture.rows[140][110] === '#' ? 'L' : '-';
    shown.push(line());
    await [1, 2, 3].reduce(async (previous) => {
      await previous;
      if (new UndoAction().canExecute(drawingContext)) {
        await runAll(scene, ['key:ctrl-z']);
      }
      shown.push(line());
    }, Promise.resolve());
    return shown.join(' ');
  }

  // Measured in Windows 95 Paint, see SelectTool.onDragCancel() and
  // cancelCopy(): Esc with Shift held does not cancel; a Ctrl drag
  // cancelled with the Shift before clear goes back to the picture before
  // the change, one step more than with it set; a paste goes away and the
  // line stays; the cancelled press leaves the Shift before as it was.
  test.each<[string, 'shift' | 'ctrl', string, boolean, string]>([
    [
      'stretched',
      'shift',
      'Esc with Shift held',
      false,
      'selected set L L L L',
    ],
    ['skewed', 'shift', 'Esc with Shift held', false, 'selected set L L L L'],
    ['stretched', 'shift', 'Esc with Shift held', true, 'selected set L L L -'],
    ['skewed', 'shift', 'Esc with Shift held', true, 'selected set L L L -'],
    ['stretched', 'shift', 'the other button', true, 'none set L L - -'],
    ['stretched', 'ctrl', 'Esc after Ctrl', false, 'none clear L L L -'],
    ['stretched', 'ctrl', 'the other button', false, 'none clear L L L -'],
    ['skewed', 'ctrl', 'Esc after Ctrl', false, 'none clear L L L -'],
    ['stretched', 'ctrl', 'Esc after Ctrl', true, 'none set L L - -'],
    ['skewed', 'ctrl', 'Esc after Ctrl', true, 'none set L L - -'],
    ['pasted', 'ctrl', 'the other button', false, 'none clear L L - -'],
    ['pasted', 'ctrl', 'the other button', true, 'none set L - - -'],
    ['pasted', 'shift', 'the other button', false, 'none clear L - - -'],
    ['pasted', 'shift', 'the other button', true, 'none set L - - -'],
  ])(
    'leaves a %s box dragged with %s, then %s, the Shift before set: %s, as %s',
    async (change, key, cancel, before, shown) => {
      expect(await cancelled(change, key, cancel, before)).toBe(shown);
    },
  );

  // Measured in Windows 95 Paint, see SelectTool.cancelCopy(): a box only
  // selected loses the line drawn last at a cancelled Ctrl drag. Not
  // measured: the same after a cancelled Ctrl drag of a box that the press
  // did not put down, which this test begins with.
  test('takes back the last step at the second of two cancelled drags', async () => {
    expect(await cancelled('stretched', 'ctrl', 'the other button', true)).toBe(
      'none set L L - -',
    );
    const scene = createScene();
    await runAll(scene, [...PICTURE, ...CHANGES.stretched]);
    scene.drawingContext.boxPress.shift = true;
    const drag = ['at:110,105', 'keydown:ctrl', 'down', 'move:20,0'];
    const cancel = [...CANCELS['the other button'], 'keyup:ctrl'];
    await runAll(scene, [...drag, ...cancel]);
    expect(scene.picture.rows[140][110]).toBe('#');
    await runAll(scene, ['line:100,150,30,0', 'drag:100,100,39,29']);
    await runAll(scene, [...drag, ...cancel]);
    expect(scene.drawingContext.selection).toBeNull();
    expect(scene.picture.rows[150][110]).toBe('.');
    expect(scene.picture.rows[140][110]).toBe('#');
  });
});

describe('SelectTool and a floating box that the press does not put down', () => {
  const BOX = ['diag:100,100,20', 'line:100,140,30,0', 'drag:100,100,39,29'];
  const MOVED = ['at:110,105', 'down', 'move:20,0', 'up'];

  /**
   * Returns which steps the press of a drag records again or in place of
   * the last one, after the given steps and with the Shift before set.
   */
  async function recordedAtPress(
    steps: string[],
    key?: 'shift' | 'ctrl',
  ): Promise<string[]> {
    const scene = createScene();
    await runAll(scene, [...BOX, ...steps, 'flag:shift']);
    const { history } = scene.drawingContext;
    const recorded: string[] = [];
    jest
      .spyOn(history as History, 'repeatLast')
      .mockImplementation(() => recorded.push('repeatLast'));
    jest
      .spyOn(history as History, 'replaceLast')
      .mockImplementation(() => recorded.push('replaceLast'));
    const at = steps.includes('move:20,0') ? 'at:135,115' : 'at:115,115';
    await runAll(
      scene,
      key
        ? [at, `keydown:${key}`, 'down', 'move:10,0', 'up', `keyup:${key}`]
        : [at, 'down', 'move:10,0', 'up'],
    );
    return recorded;
  }

  // Measured in Windows 95 Paint, see SelectTool.beginMove(): a box
  // stretched by Image > Stretch/Skew and dragged with Shift that is not
  // put down; a second move without a key adds no step.
  test.each<[string, string[], 'shift' | 'ctrl' | undefined, string[]]>([
    ['stretched, with Shift', ['stretch:100,200'], 'shift', ['replaceLast']],
    ['stretched, with Ctrl', ['stretch:100,200'], 'ctrl', []],
    ['skewed, with Ctrl', ['flag:shift', 'skew:20'], 'ctrl', ['repeatLast']],
    ['stretched, without a key', ['stretch:100,200'], undefined, []],
    ['skewed, without a key', ['skew:20'], undefined, []],
    [
      'stretched, moved, with Shift',
      ['stretch:100,200', ...MOVED],
      'shift',
      [],
    ],
  ])('records after a box %s: %j', async (_case, steps, key, recorded) => {
    expect(await recordedAtPress(steps, key)).toEqual(recorded);
  });

  // Not measured, see SelectTool.beginMove() and StretchSkewAction.lift():
  // this pins what the application does for a box stretched twice and for
  // one stretched while it floated after a move. Measured in Windows 95
  // Paint: a box scaled by the plus key adds no step, one turned by 90 or
  // 270 degrees has the picture with the box lifted recorded, see
  // FlipRotateAction.
  test.each<[string, string[], string[]]>([
    ['scaled by the plus key', ['key:kp_add'], []],
    ['turned by 90 degrees', ['rotate:90'], ['replaceLast']],
    ['turned by 270 degrees', ['rotate:270'], ['replaceLast']],
    [
      'stretched twice',
      ['stretch:100,200', 'stretch:100,200'],
      ['replaceLast'],
    ],
    ['moved, then stretched', [...MOVED, 'stretch:100,200'], []],
  ])(
    'records after a box %s with Shift: %j',
    async (_case, steps, recorded) => {
      expect(await recordedAtPress(steps, 'shift')).toEqual(recorded);
    },
  );
});

describe('SelectTool.keepsDragOnEscape()', () => {
  // Measured in Windows 95 Paint: with Shift held, Esc does nothing while
  // the box is moved, held, stretched by a handle or dragged out.
  test.each([
    ['a box that is held', ['at:115,115', 'down']],
    ['a box that is moved', ['at:115,115', 'down', 'move:6,0']],
    ['a handle that is dragged', ['at:131,115', 'down', 'move:10,0']],
    ['a new box that is dragged out', ['at:50,50', 'down', 'move:30,30']],
  ])('keeps %s with Shift held', (_name, steps) => {
    const { tool } = runSteps([...BOX, ...steps]);

    expect(tool.keepsDragOnEscape(true)).toBe(true);
    expect(tool.keepsDragOnEscape(false)).toBe(false);
  });
});

describe('SelectTool with a key while a handle is held', () => {
  // Measured in Windows 95 Paint: the box of 31 by 31 pixels at (100, 100),
  // its right handle held 15 pixels to the right, then the plus key.
  function holdHandleAndScale(): Scene {
    const scene = runSteps([...BOX, 'at:131,115', 'down', 'move:15,0']);
    expect(scene.drawingContext.selection?.outline).toMatchObject({
      width: 46,
    });
    runStep(scene, 'key:kp_add');
    return scene;
  }

  test('draws the box scaled at once, without the outline', () => {
    const { drawingContext, size } = holdHandleAndScale();

    expect(drawingContext.selection).toMatchObject({
      x: 85,
      y: 85,
      width: 62,
      height: 62,
      outline: undefined,
    });
    // The status bar keeps the size from before the key.
    expect(size).toBe('46x31');
  });

  test.each([
    [1, 47],
    [10, 56],
    [30, 76],
  ])(
    'shows the outline of the key with the new one, moved on by %i',
    (distance, width) => {
      const scene = holdHandleAndScale();

      runStep(scene, `move:${distance},0`);

      // Both are drawn, and where they meet, they take each other away:
      // what shows is the box from x = 145 to the pointer's column minus 1.
      expect(scene.drawingContext.selection).toMatchObject({
        x: 85,
        width: 62,
        outline: { x: 100, y: 100, width, height: 31 },
        lostOutline: { x: 100, y: 100, width: 46, height: 31 },
      });
      expect(scene.size).toBe(`${width}x31`);
    },
  );

  test('shows nothing of an outline before the pointer moves on', () => {
    const scene = holdHandleAndScale();
    const { selection } = scene.drawingContext;

    // A move inside of the pixel of the key is no move.
    scene.tool.onPointerMove(146, 115, scene.drawingContext, undefined, {
      x: 146.5,
      y: 115.5,
    });

    expect(selection?.outline).toBeUndefined();
  });

  test('shows the usual outline after a key before the first move', () => {
    const scene = runSteps([
      ...BOX,
      'at:131,115',
      'down',
      'key:kp_add',
      'move:15,0',
    ]);

    expect(scene.drawingContext.selection).toMatchObject({
      outline: { x: 100, width: 46 },
      lostOutline: undefined,
    });
  });

  test('stretches the box of the press by the handle at the release', () => {
    const scene = holdHandleAndScale();

    ['move:1,0', 'up'].forEach((step) => runStep(scene, step));

    expect(scene.drawingContext.selection).toMatchObject({
      x: 100,
      y: 100,
      width: 47,
      height: 31,
      outline: undefined,
      lostOutline: undefined,
    });
  });

  test('leaves the scaled box, lifted with its hole, at Esc', () => {
    const scene = holdHandleAndScale();

    ['key:esc', 'up'].forEach((step) => runStep(scene, step));

    const { selection } = scene.drawingContext;
    expect(selection).toMatchObject({ x: 85, y: 85, width: 62, height: 62 });
    expect(selection?.pixels).toBeDefined();
    expect(selection?.lostOutline).toBeUndefined();
    expect(scene.picture.rows[100].slice(100, 131)).toBe('.'.repeat(31));
  });

  test('leaves the outline of the key on the screen at Esc', () => {
    const scene = holdHandleAndScale();

    ['move:10,0', 'key:esc', 'up'].forEach((step) => runStep(scene, step));

    expect(scene.drawingContext.selection?.leftOutline).toEqual({
      x: 100,
      y: 100,
      width: 46,
      height: 31,
    });
  });

  // Measured in Windows 95 Paint: the outline stays while the handle is
  // held and goes at the release.
  test('takes the outline that Esc has left away at the release of a handle', () => {
    const scene = holdHandleAndScale();
    ['key:esc', 'up', 'at:148,115', 'down'].forEach((step) =>
      runStep(scene, step),
    );
    expect(scene.drawingContext.selection?.leftOutline).toEqual({
      x: 100,
      y: 100,
      width: 46,
      height: 31,
    });

    runStep(scene, 'up');

    expect(scene.drawingContext.selection?.leftOutline).toBeUndefined();
  });

  // Measured in Windows 95 Paint: the menu of the box opens, and the outline
  // stays with it.
  test('keeps the outline that Esc has left at the other button on the box', () => {
    const scene = holdHandleAndScale();
    ['key:esc', 'up', 'at:110,105'].forEach((step) => runStep(scene, step));
    const { drawingContext, tool } = scene;
    const secondary = { stroke: { key: 'secondary' } } as ToolColor;

    tool.onPointerDown(110, 105, drawingContext, secondary);
    tool.onPointerUp(110, 105, drawingContext, secondary);

    expect(drawingContext.selection?.leftOutline).toEqual({
      x: 100,
      y: 100,
      width: 46,
      height: 31,
    });
  });

  // Measured in Windows 95 Paint: the outline goes with either key.
  test.each(['key:kp_add', 'key:kp_subtract'])(
    'takes the outline that Esc has left away at %s',
    (key) => {
      const scene = holdHandleAndScale();

      ['key:esc', 'up', key].forEach((step) => runStep(scene, step));

      expect(scene.drawingContext.selection?.leftOutline).toBeUndefined();
    },
  );

  // Measured in Windows 95 Paint: the outline that Esc has left stays while
  // the handle is moved by 1 and by 10 pixels, the outline of the box as it
  // will be shows with it, and the release takes it away.
  test('shows the outline that Esc has left while a handle is moved', () => {
    const scene = holdHandleAndScale();
    ['key:esc', 'up', 'at:147,115', 'down', 'move:1,0'].forEach((step) =>
      runStep(scene, step),
    );
    const left = { x: 100, y: 100, width: 46, height: 31 };
    expect(getShownOutlines(scene.drawingContext.selection)).toEqual([
      left,
      { x: 85, y: 85, width: 63, height: 62 },
    ]);

    runStep(scene, 'move:9,0');
    expect(getShownOutlines(scene.drawingContext.selection)).toEqual([
      left,
      { x: 85, y: 85, width: 72, height: 62 },
    ]);

    runStep(scene, 'up');
    expect(scene.drawingContext.selection).toMatchObject({
      width: 72,
      leftOutline: undefined,
    });
  });

  // Measured in Windows 95 Paint: the other button on a handle opens no
  // menu and leaves the outline, also after its release; Esc then puts the
  // box down, and the outline goes with it.
  test('keeps the outline that Esc has left at the other button on a handle', () => {
    const scene = holdHandleAndScale();
    ['key:esc', 'up', 'at:148,115'].forEach((step) => runStep(scene, step));
    const { drawingContext, tool } = scene;
    const events: string[] = [];
    const { element } = drawingContext as unknown as {
      element: { dispatchEvent: (event: Event) => boolean };
    };
    const dispatch = element.dispatchEvent;
    element.dispatchEvent = (event) => {
      events.push(event.type);
      return dispatch(event);
    };
    const secondary = { stroke: { key: 'secondary' } } as ToolColor;

    tool.onPointerDown(148, 115, drawingContext, secondary);
    tool.onPointerUp(148, 115, drawingContext, secondary);

    expect(events).not.toContain('selection-menu');
    expect(drawingContext.selection?.leftOutline).toEqual({
      x: 100,
      y: 100,
      width: 46,
      height: 31,
    });
    runStep(scene, 'key:esc');
    expect(scene.drawingContext.selection).toBeNull();
  });

  // Measured in Windows 95 Paint: a left press inside the box takes the
  // outline away at the press; plus while the box is held scales it, and
  // after the release it is selected, its pixels drawn.
  test('takes the outline that Esc has left away at a press inside the box', () => {
    const scene = holdHandleAndScale();
    ['key:esc', 'up', 'at:110,105', 'down'].forEach((step) =>
      runStep(scene, step),
    );
    expect(scene.drawingContext.selection?.leftOutline).toBeUndefined();

    const preview = scene.drawingContext.previewContext as unknown as Picture;
    runStep(scene, 'key:kp_add');
    // The box and its frame are gone while the button is held.
    expect(scene.drawingContext.selection?.hiddenWhileHeld).toBe(true);
    expect(preview.rows.join('').trim()).toBe('');

    runStep(scene, 'up');

    const { selection } = scene.drawingContext;
    expect(selection?.hiddenWhileHeld).toBeUndefined();
    // The scaled diagonal shows.
    expect(preview.rows[110]).toContain('#');
    expect(selection).toMatchObject({ x: 54, y: 54, width: 124, height: 124 });
    expect(selection?.hidden).toBeFalsy();
    expect(getShownOutlines(selection)).toEqual([]);
  });

  // Touch has no original: a cancelled touch shows the box again, where
  // the key has put it.
  test('shows the box again when the browser cancels the held pointer', () => {
    const scene = holdHandleAndScale();
    ['key:esc', 'up', 'at:110,105', 'down', 'key:kp_add'].forEach((step) =>
      runStep(scene, step),
    );
    const preview = scene.drawingContext.previewContext as unknown as Picture;
    expect(preview.rows.join('').trim()).toBe('');

    scene.tool.onPointerCancel(scene.drawingContext);

    expect(scene.drawingContext.selection?.hiddenWhileHeld).toBeUndefined();
    expect(preview.rows.join('')).toContain('#');

    // The drag goes on: a move takes the box along, by half of its size
    // further up and to the left, as after the key.
    ['at:120,105', 'move'].forEach((step) => runStep(scene, step));
    expect(scene.drawingContext.selection).toMatchObject({ x: 33, y: 23 });
  });

  test('gives the picture back at the other button, the frame scaled', () => {
    const scene = holdHandleAndScale();

    ['down:right', 'up:right', 'up'].forEach((step) => runStep(scene, step));

    const { selection } = scene.drawingContext;
    expect(selection).toMatchObject({ x: 85, y: 85, width: 62, height: 62 });
    expect(scene.picture.rows[100].slice(99, 102)).toBe('.#.');
  });

  test('keeps the scaled box, hidden, after the other button', () => {
    const scene = holdHandleAndScale();

    ['down:right', 'up:right', 'up'].forEach((step) => runStep(scene, step));

    // The box that floats is the box that the key has scaled: its diagonal
    // is two pixels wide, so its row 15 is black in the columns 14 and 15.
    // It does not show, and nothing under it has been cleared.
    const { selection } = scene.drawingContext;
    expect(selection?.hidden).toBe(true);
    const pixels = selection?.pixels;
    expect(pixels).toMatchObject({ width: 62, height: 62 });
    const black = (x: number, y: number): boolean =>
      pixels?.data[4 * (y * 62 + x)] === 0;
    expect([13, 14, 15, 16].map((x) => black(x, 15))).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });

  // Measured in Windows 95 Paint: with a pasted box, the other button takes
  // the whole paste back, and Del afterwards removes the frame, clears
  // nothing and records no step: Undo takes back the step before the paste.
  test('leaves no paste behind in the hidden box of a paste', async () => {
    const scene = createScene();
    await runAll(scene, [
      ...BOX,
      'key:ctrl-c',
      'key:ctrl-v',
      'at:31,15',
      'down',
      'move:15,0',
      'key:kp_add',
      'down:right',
      'up:right',
      'up',
    ]);
    expect(scene.drawingContext.selection).toMatchObject({ hidden: true });
    expect(scene.drawingContext.selection?.pasted).toBeUndefined();

    await runAll(scene, ['key:delete']);
    expect(scene.picture.rows[100][100]).toBe('#');
    expect(scene.picture.rows[130][130]).toBe('#');

    await runAll(scene, ['at:250,200', 'click', 'key:ctrl-z']);

    // The diagonal, the step before the paste, is taken back.
    expect(scene.picture.rows[100][100]).toBe('.');
    expect(scene.picture.rows[130][130]).toBe('.');
  });

  // Measured in Windows 95 Paint: Cut of the hidden paste records no step,
  // and Paste afterwards gives the box scaled by the key; shown again by
  // Image > Flip/Rotate, Del of it records no step either.
  test.each([
    ['Cut', ['key:ctrl-x']],
    ['Del after a flip', ['flip:horizontal', 'key:delete']],
  ])(
    'records no step for %s of the hidden box of a paste',
    async (_, steps) => {
      const scene = createScene();
      await runAll(scene, [
        ...BOX,
        'key:ctrl-c',
        'key:ctrl-v',
        'at:31,15',
        'down',
        'move:15,0',
        'key:kp_add',
        'down:right',
        'up:right',
        'up',
        ...steps,
        'at:250,200',
        'click',
        'key:ctrl-z',
      ]);

      // The diagonal, the step before the paste, is taken back.
      expect(scene.picture.rows[100][100]).toBe('.');
      expect(scene.picture.rows[130][130]).toBe('.');
    },
  );

  test('cuts the hidden box of a paste as the key has scaled it', async () => {
    const scene = createScene();
    await runAll(scene, [
      ...BOX,
      'key:ctrl-c',
      'key:ctrl-v',
      'at:31,15',
      'down',
      'move:15,0',
      'key:kp_add',
      'down:right',
      'up:right',
      'up',
      'key:ctrl-x',
      'key:ctrl-v',
    ]);

    expect(scene.drawingContext.selection).toMatchObject({
      x: 0,
      y: 0,
      width: 62,
      height: 62,
    });
  });

  // Measured in Windows 95 Paint: the status bar shows no position while the
  // box is hidden, also with the pointer placed inside of its frame, the
  // position while the box is moved, and none after the release.
  test('hides the position around the hidden box as around any box', () => {
    const scene = holdHandleAndScale();
    ['down:right', 'up:right', 'up', 'at:115,115'].forEach((step) =>
      runStep(scene, step),
    );
    const { drawingContext, tool } = scene;
    const hidesPosition = (): boolean =>
      tool.hidesPosition(scene.pointer.x, scene.pointer.y, drawingContext);
    expect(hidesPosition()).toBe(true);

    runStep(scene, 'down');
    runStep(scene, 'move:20,0');
    expect(hidesPosition()).toBe(false);

    runStep(scene, 'up');
    expect(hidesPosition()).toBe(true);
  });

  // Measured in Windows 95 Paint: with the pointer moved inside of the
  // frame of the hidden box and no button held, the status bar shows no
  // position, as for a box only selected; the box of 62 by 62 pixels at
  // (85, 85) hides it from x 82 to 149, and it shows at 81 and 150, and at
  // y 150.
  test.each([
    [115, 115, true],
    [120, 115, true],
    [130, 122, true],
    [149, 115, true],
    [82, 115, true],
    [150, 115, false],
    [81, 115, false],
    [115, 150, false],
    [230, 222, false],
    [200, 300, false],
  ])(
    'hides the position at (%i, %i) around the hidden box: %s',
    (x, y, hides) => {
      const scene = holdHandleAndScale();
      ['down:right', 'up:right', 'up'].forEach((step) => runStep(scene, step));
      const { drawingContext, tool } = scene;
      expect(drawingContext.selection?.hidden).toBe(true);

      expect(tool.hidesPosition(x, y, drawingContext)).toBe(hides);
    },
  );

  // Measured in Windows 95 Paint: while the box is hidden, a drag inside of
  // its frame shows the scaled box from the first move on.
  test('shows the hidden box from the first move of a drag', () => {
    const scene = holdHandleAndScale();
    ['down:right', 'up:right', 'up', 'at:115,115', 'down'].forEach((step) =>
      runStep(scene, step),
    );
    const { drawingContext } = scene;
    expect(drawingContext.selection?.hidden).toBe(true);

    runStep(scene, 'move:1,0');

    expect(drawingContext.selection?.hidden).toBeUndefined();
  });

  // Measured in Windows 95 Paint: a click on a handle of the hidden box and
  // the plus key show it, the plus key at four times the size.
  test.each([
    ['a click on a handle', ['at:147,115', 'click']],
    ['the plus key', ['key:kp_add']],
  ])('shows the hidden box after %s', (_name, steps) => {
    const scene = holdHandleAndScale();

    ['down:right', 'up:right', 'up', ...steps].forEach((step) =>
      runStep(scene, step),
    );

    expect(scene.drawingContext.selection?.hidden).toBeUndefined();
  });

  describe('in a second drag of a handle', () => {
    // A first drag of the right handle with the key, released 47 pixels
    // wide, with red as the secondary color: the box floats and has left its
    // hole. Its right handle takes hold from x = 146 to 148.
    function stretchWithKey(): Scene {
      return runSteps([
        'secondary:red',
        ...BOX,
        'at:131,115',
        'down',
        'move:15,0',
        'key:kp_add',
        'move:1,0',
        'up',
      ]);
    }

    test('keeps the hole when the other button cancels it', () => {
      const scene = stretchWithKey();

      [
        'at:147,115',
        'down',
        'move:10,0',
        'down:right',
        'up:right',
        'up',
      ].forEach((step) => runStep(scene, step));

      expect(scene.picture.rows[110].slice(100, 131)).toBe('r'.repeat(31));
      expect(scene.drawingContext.selection).toMatchObject({ width: 47 });
    });

    test('stretches nothing at a release without a move', () => {
      const scene = stretchWithKey();

      ['at:148,115', 'down', 'up'].forEach((step) => runStep(scene, step));

      expect(scene.drawingContext.selection).toMatchObject({ width: 47 });
    });

    test('shows no outline while the pointer stays in its pixel', () => {
      const { tool, drawingContext } = stretchWithKey();

      tool.onPointerDown(147, 115, drawingContext, undefined, {
        x: 147.2,
        y: 115.2,
      });
      tool.onPointerMove(147, 115, drawingContext, undefined, {
        x: 147.8,
        y: 115.8,
      });

      expect(drawingContext.selection?.outline).toBeUndefined();
    });
  });

  // Measured in Windows 95 Paint: a box moved by 20 first, its right handle
  // held 15 to the right, the plus key, then the other button.
  test('takes back the move of a box that floated at the other button', () => {
    const scene = runSteps([
      'secondary:red',
      ...BOX,
      'drag:115,115,20,0',
      'at:151,115',
      'down',
      'move:15,0',
      'key:kp_add',
      'down:right',
      'up:right',
      'up',
    ]);

    expect(scene.drawingContext.selection).toMatchObject({
      x: 105,
      y: 85,
      width: 62,
      height: 62,
    });
    // The diagonal where it was first, and no hole.
    expect(scene.picture.rows[110].slice(100, 112)).toBe('..........#.');
  });

  // Measured in Windows 95 Paint: the box with its diagonal copied and
  // pasted at (0, 0), moved to (200, 200) or not, its right handle held 15
  // to the right, the plus key, the other button, the release, then Del.
  test.each([
    ['not moved', [], -15],
    ['moved', ['drag:15,15,200,200'], 185],
  ])('takes back the whole paste of a box %s', (_name, steps, place) => {
    const scene = runSteps(BOX.slice(0, 1));
    const { drawingContext, picture } = scene;
    // Pasted as the paste does it: a box that floats, and no step.
    drawingContext.selection = {
      x: 0,
      y: 0,
      width: 31,
      height: 31,
      pixels: picture.getImageData(100, 100, 31, 31) as unknown as ImageData,
    };
    const right = place < 0 ? 31 : 231;
    const blacks = () => picture.rows.join('').split('#').length - 1;
    runSteps(
      [...steps, `at:${right},${right - 16}`, 'down', 'move:15,0'],
      scene,
    );
    runSteps(['key:kp_add', 'down:right', 'up:right', 'up'], scene);

    // Only the diagonal that was copied, and the frame at the place the
    // key has given the box, whose pixels do not show.
    expect(drawingContext.selection?.hidden).toBe(true);
    expect(blacks()).toBe(31);
    expect(drawingContext.selection).toMatchObject({
      x: place,
      y: place,
      width: 62,
      height: 62,
    });
    runStep(scene, 'key:delete');
    expect(drawingContext.selection).toBeNull();
    expect(blacks()).toBe(31);
  });

  // Not measured: the Free-Form Select tool, which shares the rule: its
  // area floats scaled and hidden, and letting go of it draws it.
  test('hides the scaled area of the Free-Form Select tool as well', () => {
    const scene = runSteps([
      'secondary:red',
      'diag:100,100,31',
      'tool:freeform',
      'at:90,90',
      'down',
      'move:50,0',
      'move:0,50',
      'move:-50,0',
      'up',
      'at:142,115',
      'down',
      'move:15,0',
      'key:kp_add',
      'down:right',
      'up:right',
      'up',
    ]);
    const { drawingContext, picture } = scene;

    expect(drawingContext.selection?.hidden).toBe(true);
    expect(drawingContext.selection?.mask).toBeDefined();
    // The diagonal where it was, and no hole.
    expect(picture.rows[110].slice(108, 113)).toBe('..#..');

    runSteps(['at:299,239', 'click'], scene);

    // The area put down doubled: its diagonal two pixels wide.
    expect(picture.rows[110].slice(108, 113)).toBe('.##..');
  });

  // Measured in Windows 95 Paint: a second key while the handle is held
  // counts the outline that was drawn last.
  test('counts the outline of a second key after a move', () => {
    const scene = holdHandleAndScale();

    ['move:5,0', 'key:kp_add', 'move:1,0'].forEach((step) =>
      runStep(scene, step),
    );

    expect(scene.drawingContext.selection).toMatchObject({
      outline: { x: 100, width: 52 },
      lostOutline: { x: 100, width: 51 },
    });
  });

  test('counts the outline before two keys without a move', () => {
    const scene = holdHandleAndScale();

    ['key:kp_add', 'move:1,0'].forEach((step) => runStep(scene, step));

    expect(scene.drawingContext.selection).toMatchObject({
      outline: { x: 100, width: 47 },
      lostOutline: { x: 100, width: 46 },
    });
  });

  // Not measured: the other button or Esc after a second key. They act as
  // after one key here.
  function scaleTwice(): Scene {
    const scene = runSteps([
      'secondary:red',
      ...BOX,
      'at:131,115',
      'down',
      'move:15,0',
      'key:kp_add',
      'move:1,0',
      'key:kp_add',
    ]);
    expect(scene.drawingContext.selection).toMatchObject({
      x: 54,
      y: 54,
      width: 124,
    });
    return scene;
  }

  test('gives the picture back at the other button after a second key', () => {
    const scene = scaleTwice();

    ['down:right', 'up:right', 'up', 'key:delete'].forEach((step) =>
      runStep(scene, step),
    );

    // The diagonal, no hole, and Del has cleared nothing.
    expect(scene.picture.rows[110].slice(100, 112)).toBe('..........#.');
  });

  test('leaves the box of the second key and its outline at Esc', () => {
    const scene = scaleTwice();

    ['key:esc', 'up'].forEach((step) => runStep(scene, step));

    const { selection } = scene.drawingContext;
    expect(selection).toMatchObject({ x: 54, y: 54, width: 124 });
    expect(selection?.leftOutline).toEqual({
      x: 100,
      y: 100,
      width: 47,
      height: 31,
    });
    expect(scene.picture.rows[110][100]).toBe('r');
  });
});

describe('FreeFormSelectTool with the outline that Esc has left', () => {
  // Measured in Windows 95 Paint, once each: an area drawn around the box,
  // its right handle dragged 15 pixels to the right, plus, Esc, released.
  function leaveOutline(): Scene {
    const scene = runSteps([
      'diag:100,100,31',
      'tool:freeform',
      'at:98,98',
      'down',
      'move:46,0',
      'move:0,34',
      'move:-46,0',
      'move:0,-34',
      'up',
      'at:146,115',
      'down',
      'move:15,0',
      'key:kp_add',
      'key:esc',
      'up',
    ]);
    expect(scene.drawingContext.selection?.leftOutline).toBeDefined();
    return scene;
  }

  test('keeps it while a handle is held and takes it away at the release', () => {
    const scene = leaveOutline();
    const selection = scene.drawingContext.selection;
    const { x = 0, y = 0, width = 0, height = 0 } = selection ?? {};
    // The pixel before the line on the right of the frame.
    [`at:${x + width},${y + Math.floor(height / 2)}`, 'down'].forEach((step) =>
      runStep(scene, step),
    );
    expect(scene.drawingContext.selection?.leftOutline).toBeDefined();

    runStep(scene, 'up');

    expect(scene.drawingContext.selection?.leftOutline).toBeUndefined();
  });

  test('keeps it at the other button on the area', () => {
    const scene = leaveOutline();
    const { drawingContext, tool } = scene;
    const secondary = { stroke: { key: 'secondary' } } as ToolColor;

    tool.onPointerDown(110, 105, drawingContext, secondary);
    tool.onPointerUp(110, 105, drawingContext, secondary);

    expect(drawingContext.selection?.leftOutline).toBeDefined();
  });

  test.each(['key:kp_add', 'key:kp_subtract'])('takes it away at %s', (key) => {
    const scene = leaveOutline();

    runStep(scene, key);

    expect(scene.drawingContext.selection?.leftOutline).toBeUndefined();
  });
});

describe('SelectTool with Undo and Repeat after the box is let go', () => {
  // Measured in Windows 95 Paint: three steps before the box, Clear Image,
  // the diagonal and a line below it, then the box selected and let go by
  // a press outside of it.
  function letGo(steps: string[]): Scene {
    const scene = createScene();
    // The step of Clear Image.
    scene.drawingContext.history?.commit();
    return runSteps(
      [
        'diag:100,100,31',
        'line:100,140,30,0',
        ...BOX,
        ...steps,
        'at:300,300',
        'click',
      ],
      scene,
    );
  }

  /**
   * Returns whether Undo and Repeat can be chosen, as the Edit menu shows
   * them, after each of the given steps.
   */
  function menuStates(scene: Scene, steps: string[]): boolean[][] {
    const { drawingContext } = scene;
    return steps.map((step) => {
      runStep(scene, step);
      return [
        new UndoAction().canExecute(drawingContext),
        new RedoAction().canExecute(drawingContext),
      ];
    });
  }

  const FOUR_UNDOS = ['key:ctrl-z', 'key:ctrl-z', 'key:ctrl-z', 'key:ctrl-z'];
  const HANDLE_CLICK = ['at:131,115', 'down', 'up'];
  const CANCELLED = ['at:131,115', 'down', 'move:10,0', 'down:right', 'up'];

  test.each([
    ['a box only selected', []],
    ['a click on a handle', HANDLE_CLICK],
    ['a drag of a handle cancelled by the other button', CANCELLED],
  ])('offers Undo three times after %s', (_name, steps) => {
    const scene = letGo(steps);

    expect(menuStates(scene, FOUR_UNDOS)).toEqual([
      [true, true],
      [true, true],
      [false, true],
      [false, true],
    ]);
  });

  // Measured in Windows 95 Paint: a keypad plus while a handle is held,
  // then the release, Esc or the other button, and the box let go of: the
  // first Undo gives back the picture as it was before the press, the second
  // changes nothing that shows, the third takes back the line; Repeat gives
  // the line back, then nothing that shows, then the box as it was let go.
  // A move cancelled by Esc or the other button leaves one step that shows
  // nothing: the second Undo takes back the line, the third the diagonal.
  const KEY = ['at:131,115', 'down', 'move:15,0', 'key:kp_add'];
  const MOVE = ['at:115,115', 'down', 'move:20,0'];
  const OTHER = ['down:right', 'up:right', 'up'];
  // What shows after each Undo: the diagonal ("d") and the line ("l").
  const KEY_UNDOS = ['dl', 'dl', 'd', 'd'];
  const MOVE_UNDOS = ['dl', 'd', '', ''];
  const ONE_STEP_UNDOS = ['dl', 'd', '', ''];
  // Undo keeps three steps: the diagonal stays.
  const TWO_STEP_UNDOS = ['dl', 'dl', 'd', 'd'];
  test.each([
    ['the key and the release', [...KEY, 'up'], KEY_UNDOS],
    ['the key and Esc', [...KEY, 'key:esc', 'up'], KEY_UNDOS],
    ['the key and the other button', [...KEY, ...OTHER], KEY_UNDOS],
    ['a move and Esc', [...MOVE, 'key:esc', 'up'], MOVE_UNDOS],
    ['a move and the other button', [...MOVE, ...OTHER], MOVE_UNDOS],
    // Measured in Windows 95 Paint: a Ctrl drag of a box only selected is
    // one step, the first Undo takes back the copy, the second the line. A
    // move without a key is two, the second Undo shows nothing new.
    [
      'a Ctrl drag',
      ['keydown:ctrl', ...MOVE, 'up', 'keyup:ctrl'],
      ONE_STEP_UNDOS,
    ],
    ['a move', [...MOVE, 'up'], TWO_STEP_UNDOS],
    // Measured in Windows 95 Paint: a Shift drag of a box only selected is
    // one step as well.
    [
      'a Shift drag',
      ['keydown:shift', ...MOVE, 'up', 'keyup:shift'],
      ONE_STEP_UNDOS,
    ],
    // Measured in Windows 95 Paint: Ctrl at the press of a box that floats
    // after a move puts it down, as a step: the first Undo gives back the
    // moved box over its hole, the second the picture before the move, the
    // third changes nothing that shows.
    [
      'a move and a Ctrl drag',
      [
        ...MOVE,
        'up',
        'keydown:ctrl',
        'at:135,115',
        'down',
        'move:20,0',
        'up',
        'keyup:ctrl',
      ],
      ['l', 'dl', 'dl', 'dl'],
    ],
  ])('keeps the steps of %s', (_name, steps, expected) => {
    const scene = runSteps([
      'diag:100,100,31',
      'line:100,140,30,0',
      'drag:100,100,30,30',
      ...steps,
      'at:300,300',
      'click',
    ]);
    const { drawingContext, picture } = scene;
    const after = FOUR_UNDOS.map((step) => {
      runStep(scene, step);
      const { rows } = picture;
      return (
        (rows[110][110] === '#' ? 'd' : '') +
        (rows[140][110] === '#' ? 'l' : '')
      );
    });

    expect(after).toEqual(expected);
    expect(new UndoAction().canExecute(drawingContext)).toBe(false);
  });

  test.each([
    [1, [false, false]],
    [2, [true, false]],
    [3, [true, true]],
  ])('offers Repeat after %i Undo and a click on a handle', (undos, states) => {
    const scene = letGo(HANDLE_CLICK);
    FOUR_UNDOS.slice(0, undos).forEach((step) => runStep(scene, step));

    expect(
      menuStates(scene, ['key:f4', 'key:f4']).map(([, repeat]) => repeat),
    ).toEqual(states);
  });
});

describe('SelectTool with Undo while the box floats', () => {
  // Measured in Windows 95 Paint: File > New, three marks A, B and C, then
  // the box around A selected and moved, not let go of, then Undo four
  // times. The move is shorter here, for the smaller picture.
  function floating(): Scene {
    const scene = createScene();
    // The step of File > New.
    scene.drawingContext.history?.commit();
    return runSteps(
      [
        'line:20,10,0,20',
        'line:50,10,0,20',
        'line:80,10,0,20',
        'drag:10,5,20,30',
        'drag:15,15,150,150',
      ],
      scene,
    );
  }

  /**
   * Returns the marks A, B and C, the moved copy of A, whether a box is
   * selected and whether Undo can be chosen, after each Undo.
   */
  function undoFourTimes(scene: Scene): string[] {
    const { drawingContext, picture } = scene;
    return ['', '', '', ''].map(() => {
      runStep(scene, 'key:ctrl-z');
      const row = picture.rows[20];
      return [
        row[20] + row[50] + row[80] + row[170],
        drawingContext.selection ? 'selected' : 'none',
        new UndoAction().canExecute(drawingContext) ? 'undo' : 'no undo',
      ].join(' ');
    });
  }

  test('lets go of the box as a step and takes it back', () => {
    const scene = floating();

    expect(scene.picture.rows[20][20]).toBe('.');
    expect(scene.drawingContext.selection?.pixels).toBeDefined();
    expect(undoFourTimes(scene)).toEqual([
      '###. none undo',
      '###. none undo',
      '##.. none no undo',
      '##.. none no undo',
    ]);
  });

  test('takes back the whole move after a click on a handle', () => {
    // Measured in Windows 95 Paint: the first Undo. Not measured: the ones
    // after it, which go as without the click here.
    const scene = floating();
    runSteps(['at:181,170', 'down', 'up'], scene);
    expect(scene.drawingContext.selection?.pixels).toBeDefined();

    expect(undoFourTimes(scene)).toEqual([
      '###. none undo',
      '###. none undo',
      '##.. none no undo',
      '##.. none no undo',
    ]);
  });
});

describe('SelectTool and a picture that has changed', () => {
  // Measured in Windows 95 Paint: on a picture that has not changed, File >
  // New asks whether to save it after a click on a handle, after a drag of
  // a handle that the other button or Esc takes back, and after a keypad
  // plus while a handle is held, then Esc or the other button, each let go
  // of by a click outside; it asks nothing with a box that is only selected
  // and after a move that Esc or the other button takes back.
  const KEY_HELD = ['at:131,115', 'down', 'move:15,0', 'key:kp_add'];
  const MOVE_HELD = ['at:115,115', 'down', 'move:20,0'];
  const OUTSIDE = ['at:300,300', 'click'];
  test.each([
    ['the key, then Esc', [...KEY_HELD, 'key:esc', 'up', ...OUTSIDE], true],
    [
      'the key, then the other button',
      [...KEY_HELD, 'down:right', 'up:right', 'up', ...OUTSIDE],
      true,
    ],
    [
      'a move cancelled by Esc',
      [...MOVE_HELD, 'key:esc', 'up', ...OUTSIDE],
      false,
    ],
    [
      'a move cancelled by the other button',
      [...MOVE_HELD, 'down:right', 'up:right', 'up', ...OUTSIDE],
      false,
    ],
    [
      'a move cancelled by Esc, then Del, which is no step',
      [...MOVE_HELD, 'key:esc', 'up', 'key:delete'],
      false,
    ],
    ['a box only selected', [], false],
    ['a click on a handle', ['at:131,115', 'down', 'up'], true],
    [
      'a drag of a handle cancelled by the other button',
      ['at:131,115', 'down', 'move:10,0', 'down:right', 'up:right', 'up'],
      true,
    ],
    [
      'a drag of a handle cancelled by Esc',
      ['at:131,115', 'down', 'move:10,0', 'key:esc', 'up'],
      true,
    ],
  ])('tells whether %s counts as a change', (_name, steps, isChanged) => {
    const scene = createScene();
    scene.drawingContext.document.dirty = false;

    runSteps(['drag:100,100,30,30', ...steps], scene);

    expect(scene.drawingContext.document.dirty).toBe(isChanged);
  });

  // A cancelled move gives back what the picture was before it: a picture
  // that had changed already stays changed.
  test.each([
    ['Esc', [...MOVE_HELD, 'key:esc', 'up', ...OUTSIDE]],
    ['the other button', [...MOVE_HELD, 'down:right', 'up:right', 'up']],
  ])(
    'keeps a changed picture changed after a move cancelled by %s',
    (_name, steps) => {
      const scene = createScene();
      scene.drawingContext.document.dirty = true;

      runSteps(['drag:100,100,30,30', ...steps], scene);

      expect(scene.drawingContext.document.dirty).toBe(true);
    },
  );

  // The state before a move belongs to its press: after a move that was
  // let go of, a press on the box that Esc cancels without a move leaves
  // the picture changed.
  test('forgets the state before an earlier move at the next press', () => {
    const scene = createScene();
    scene.drawingContext.document.dirty = false;
    runSteps(['drag:100,100,30,30', ...MOVE_HELD, 'up'], scene);
    expect(scene.drawingContext.document.dirty).toBe(true);

    runSteps(['at:135,115', 'down', 'key:esc', 'up'], scene);

    expect(scene.drawingContext.document.dirty).toBe(true);
  });
});

describe('SelectTool and the position in the status bar', () => {
  // Measured in Windows 95 Paint: the box (100, 100) to (130, 130). The
  // position is empty from three pixels before the box to three after it,
  // corners included, and shows from the fourth pixel on.
  test.each([
    [97, 105, true],
    [96, 105, false],
    [133, 105, true],
    [134, 105, false],
    [105, 97, true],
    [105, 96, false],
    [105, 133, true],
    [105, 134, false],
    [97, 97, true],
    [96, 97, false],
    [133, 133, true],
    [133, 134, false],
    [115, 115, true],
  ])('hides it at (%i, %i) around a selected box: %s', (x, y, isHidden) => {
    const { tool, drawingContext } = runSteps(BOX);

    expect(tool.hidesPosition(x, y, drawingContext)).toBe(isHidden);
  });

  // Measured in Windows 95 Paint at 400 %: the box (20, 20) to (31, 31),
  // which lies from 80 to 127 on the screen, counted from the corner of the
  // picture. The border is three pixels of the screen wide.
  test.each([
    [76, false],
    [77, true],
    [130, true],
    [131, false],
  ])('hides it at %i on the screen at 400 %%: %s', (column, isHidden) => {
    const { tool, drawingContext } = createScene();
    drawingContext.magnifierSize = 4;
    drawingContext.selection = { x: 20, y: 20, width: 12, height: 12 };
    const at = (screen: number): number => Math.floor(screen / 4);

    expect(
      tool.hidesPosition(at(column), 25, drawingContext, {
        x: column,
        y: 100,
      }),
    ).toBe(isHidden);
    expect(
      tool.hidesPosition(25, at(column), drawingContext, {
        x: 100,
        y: column,
      }),
    ).toBe(isHidden);
  });

  // Measured in Windows 95 Paint: a handle held, also with the pointer
  // outside of the border; the box held before and while it is moved; the
  // release, a click on a handle and a cancelled drag of a handle.
  test.each([
    ['a handle that is dragged', ['at:131,115', 'down', 'move:15,0'], true],
    ['a box that is held', ['at:115,115', 'down'], true],
    ['a box that is moved', ['at:115,115', 'down', 'move:20,0'], false],
    ['a box after the move', ['drag:115,115,20,0', 'at:135,115'], true],
    ['a click on a handle', ['at:131,115', 'click', 'at:115,115'], true],
    [
      'a cancelled drag of a handle',
      ['at:131,115', 'down', 'move:10,0', 'key:esc', 'up', 'at:115,115'],
      true,
    ],
  ])('tells whether it hides it for %s', (_name, steps, isHidden) => {
    const { tool, drawingContext, pointer } = runSteps([...BOX, ...steps]);

    expect(tool.hidesPosition(pointer.x, pointer.y, drawingContext)).toBe(
      isHidden,
    );
  });

  test('shows it far from a box that floats', () => {
    const { tool, drawingContext } = runSteps([...BOX, 'drag:115,115,100,100']);

    expect(tool.hidesPosition(196, 205, drawingContext)).toBe(false);
    expect(tool.hidesPosition(197, 205, drawingContext)).toBe(true);
  });

  // Measured in Windows 95 Paint: the area (89, 89) to (141, 141) of the
  // Free-Form Select tool, and its right handle dragged by 10.
  test.each([
    ['inside of the area', ['at:115,115'], true],
    ['outside of the area', ['at:300,300'], false],
    ['a handle that is dragged', ['at:142,115', 'down', 'move:10,0'], true],
  ])(
    'tells with the Free-Form Select tool whether it hides it for %s',
    (_name, steps, isHidden) => {
      const { tool, drawingContext, pointer } = runSteps([
        'diag:100,100,31',
        'tool:freeform',
        'at:90,90',
        'down',
        'move:50,0',
        'move:0,50',
        'move:-50,0',
        'up',
        ...steps,
      ]);

      expect(tool.hidesPosition(pointer.x, pointer.y, drawingContext)).toBe(
        isHidden,
      );
    },
  );
});

describe('SelectTool and a pasted box emptied by a press with Shift', () => {
  const PASTED = [
    'secondary:yellow',
    'diag:100,100,20',
    'drag:100,100,39,29',
    'key:ctrl-c',
    'key:ctrl-v',
  ];

  /**
   * The picture before the paste: the diagonal of the copied box and a line
   * below it, the last step.
   */
  const BEFORE = [
    'secondary:yellow',
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
    'key:ctrl-c',
    'key:ctrl-v',
  ];
  const EMPTIED = ['at:15,15', 'keydown:shift', 'down', 'up', 'keyup:shift'];

  /**
   * Returns how many times Undo takes back a step whose pictures look the
   * same before the line goes, at most three.
   */
  function countStepsBeforeLine(scene: Scene): number {
    for (let count = 0; count < 3; count++) {
      runStep(scene, 'key:ctrl-z');
      if (scene.picture.rows[140][110] === '.') {
        return count;
      }
    }
    return 3;
  }

  // Measured in Windows 95 Paint, see SelectTool.emptyBox(): the emptied
  // paste puts nothing down, let go of by a click outside or by Del. A drag
  // puts it down, see the scenes of win95-select-modifiers.txt.
  test.each([
    ['let go of', EMPTIED, 1],
    ['deleted', [...EMPTIED, 'key:delete'], 1],
  ])('puts nothing down from an emptied paste %s', async (_, steps, count) => {
    const scene = createScene();
    await runAll(scene, BEFORE);
    const before = scene.picture.rows;
    await runAll(scene, [...steps, 'at:290,230', 'click']);

    expect(scene.drawingContext.selection).toBeNull();
    expect(scene.picture.rows).toEqual(before);
    expect(countStepsBeforeLine(scene)).toBe(count);
  });

  // Measured in Windows 95 Paint: dragged with Shift, the emptied paste
  // shows its pixels again, leaves a trail of them, and the click outside
  // puts it down: the first Undo takes back the trail and the paste
  // together, the second changes nothing that shows.
  test('leaves a trail of its pixels dragged with Shift', async () => {
    const scene = createScene();
    await runAll(scene, BEFORE);
    const shift = [
      'keydown:shift',
      'down',
      'move:150,150',
      'up',
      'keyup:shift',
    ];
    await runAll(scene, [...EMPTIED, ...shift]);

    expect(scene.drawingContext.selection?.hidden).toBeUndefined();
    await runAll(scene, ['at:290,230', 'click']);
    // The diagonal of the paste where it was let go of.
    expect(scene.picture.rows[160].slice(158, 163)).toBe('..#..');
    expect(countStepsBeforeLine(scene)).toBe(2);
  });

  // Measured in Windows 95 Paint: a press with Shift and a release without
  // a move on a box that floats and is not pasted, while the Shift before
  // is clear, puts it down where it floats, and it floats on as it was,
  // see SelectTool.pressBox(), for a moved and a stretched box. Not
  // measured: a box skewed by Image > Stretch/Skew, which does the same
  // here.
  test.each([
    ['moved', ['at:110,105', 'down', 'move:20,0', 'up'], 'at:130,105'],
    ['stretched', ['stretch:200,100'], 'at:110,105'],
    ['skewed', ['skew:20'], 'at:110,105'],
  ])(
    'leaves a %s box as it was after a press with Shift without a move',
    async (_, change, at) => {
      const scene = createScene();
      await runAll(scene, [...PASTED.slice(0, 3), ...change]);
      const { drawingContext } = scene;
      const pixels = Array.from(drawingContext.selection?.pixels?.data ?? []);
      await runAll(scene, [at, 'keydown:shift', 'down', 'up', 'keyup:shift']);
      expect(drawingContext.selection?.hidden).toBeFalsy();
      expect(Array.from(drawingContext.selection?.pixels?.data ?? [])).toEqual(
        pixels,
      );
      expect(pixels.length).toBeGreaterThan(0);
    },
  );

  // Measured in Windows 95 Paint, with the Shift before clear: the box
  // that the other button has left hidden, pressed with Shift and released
  // without a move, shows again, scaled, and stays after the click
  // outside, see the scenes of win95-select-modifiers.txt.
  test('shows the hidden box after a press with Shift', async () => {
    const scene = createScene();
    await runAll(scene, ['diag:100,100,31', 'drag:100,100,30,30']);
    await runAll(scene, ['at:131,115', 'down', 'move:15,0', 'key:kp_add']);
    await runAll(scene, ['down:right', 'up:right', 'up']);
    const { drawingContext } = scene;
    expect(drawingContext.selection?.hidden).toBe(true);
    await runAll(scene, ['at:115,115', 'keydown:shift', 'down', 'up']);
    expect(drawingContext.selection?.hidden).toBeUndefined();
  });
});

describe('SelectTool and a box stretched by a handle, pressed with Shift', () => {
  const STRETCHED = [
    'secondary:yellow',
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
    ...['at:140,115', 'down', 'move:10,0', 'up'],
  ];
  const CLICK = ['at:110,105', 'keydown:shift', 'down', 'up', 'keyup:shift'];

  // Measured in Windows 95 Paint, released without a move and let go of by
  // a click outside: with the Shift before clear, the press puts the box
  // down, and the stretched box stays; with it set, the box is emptied,
  // the hole shows and the stretch is lost, see SelectTool.emptyBox(). The
  // first Undo gives back the picture after the click, the second the
  // picture before the stretch, and the third changes nothing that shows
  // or takes back the line.
  test.each([
    ['clear', false, '#', '#'],
    ['set', true, 'y', '.'],
  ])(
    'keeps the stretch or not, the Shift before %s',
    async (_, before, shown, third) => {
      const scene = createScene();
      await runAll(scene, [...STRETCHED, ...(before ? ['flag:shift'] : [])]);
      await runAll(scene, [...CLICK, 'at:290,230', 'click']);
      const after = scene.picture.rows;
      expect(after[100][100]).toBe(shown);

      runStep(scene, 'key:ctrl-z');
      expect(scene.picture.rows).toEqual(after);
      runStep(scene, 'key:ctrl-z');
      expect(scene.picture.rows[100].slice(100, 142)).toBe(
        '#' + '.'.repeat(39) + '..',
      );
      runStep(scene, 'key:ctrl-z');
      expect(scene.picture.rows[140][110]).toBe(third);
    },
  );

  // Measured in Windows 95 Paint, with the Shift before set: a drag without
  // a key of the emptied box shows the stretched box again, over its hole,
  // and the click outside puts it down. The first and the second Undo give
  // back the emptied picture, the third the picture before the stretch.
  test('shows the emptied box again in a drag without a key', async () => {
    const scene = createScene();
    await runAll(scene, STRETCHED.slice(0, 3));
    const before = scene.picture.rows;
    await runAll(scene, [...STRETCHED.slice(3), 'flag:shift', ...CLICK]);
    const emptied = scene.picture.rows;
    await runAll(scene, ['at:110,105', 'down', 'move:30,0', 'up']);
    expect(scene.drawingContext.selection?.hidden).toBeUndefined();
    await runAll(scene, ['at:290,230', 'click']);
    // The stretched diagonal at the new place, two pixels in a row by turns.
    expect(scene.picture.rows[101].slice(129, 134)).toBe('y.##.');
    expect(scene.picture.rows[100][110]).toBe('y');

    const undone = [1, 2, 3].map(() => {
      runStep(scene, 'key:ctrl-z');
      return scene.picture.rows;
    });
    expect(undone).toEqual([emptied, emptied, before]);
  });
});

describe('SelectTool and the pixels of a box from before a command', () => {
  // A box of 40 by 30 pixels whose diagonal and line tell a flip apart.
  const FLIPPED = [
    'diag:100,100,20',
    'line:100,103,24,0',
    'drag:100,100,39,29',
    'flip:horizontal',
  ];

  /**
   * Runs the steps and returns how often the last step was recorded anew.
   */
  async function countReplacedSteps(steps: string[]): Promise<number> {
    const scene = createScene();
    await runAll(scene, steps.slice(0, 4));
    const replaceLast = jest.spyOn(
      scene.drawingContext.history as History,
      'replaceLast',
    );
    await runAll(scene, steps.slice(4));
    return replaceLast.mock.calls.length;
  }

  // Measured in Windows 95 Paint: a copy left with Ctrl brings back the
  // pixels from before the flip where it lies, see restoreStaleCopyPlace();
  // dragged again with Ctrl before it is let go of, the first Undo
  // afterwards shows none of them. Not measured: a drag without a key that
  // ends on the box's place, and a second drag with Ctrl that is
  // cancelled, which take none of them back here either.
  test.each<[string, string[], number]>([
    ['a copy with Ctrl', ['at:110,105|keydown:ctrl|down|move:10,0|up'], 1],
    [
      'a copy with Ctrl dragged again with Ctrl',
      [
        'at:110,105|keydown:ctrl|down|move:10,0|up',
        'at:120,105|down|move:10,0|up|keyup:ctrl',
      ],
      0,
    ],
    ['a drag without a key', ['at:110,105|down|move:10,0|up'], 0],
    [
      'a second drag with Ctrl, cancelled',
      [
        'at:110,105|keydown:ctrl|down|move:10,0|up',
        'at:120,105|down|move:10,0|key:esc|up|keyup:ctrl',
      ],
      0,
    ],
  ])('takes them back for %s', async (_name, drags, replaced) => {
    const steps = [...FLIPPED, ...drags.join('|').split('|')];

    expect(await countReplacedSteps([...steps, 'at:300,300', 'click'])).toBe(
      replaced,
    );
  });

  // Measured in Windows 95 Paint: a drag with Ctrl of a box turned by 180
  // degrees, cancelled after a move, leaves the pixels from before the turn
  // flipped horizontally, see restoreStaleBox(). Not measured: a cancel
  // before the first move, which takes back the turn here and leaves the
  // box as the step before shows it.
  test.each<[string, number]>([
    ['at:110,105|keydown:ctrl|down|move:10,0|keyup:ctrl|key:esc|up', 1],
    ['at:110,105|keydown:ctrl|down|down:right|up:right|up|keyup:ctrl', 0],
    ['at:110,105|down|key:esc|up', 0],
  ])('restores a box turned by 180 degrees for %s', async (drag, replaced) => {
    const steps = [...FLIPPED.slice(0, 3), 'rotate:180', ...drag.split('|')];

    expect(await countReplacedSteps(steps)).toBe(replaced);
  });
});

describe('SelectTool with a press after an Undo', () => {
  const UNDONE = [
    'diag:100,100,20',
    'line:100,140,30,0',
    'key:ctrl-z',
    'drag:100,100,39,29',
  ];

  // Measured in Windows 95 Paint: a press with Shift on a box only
  // selected, released without a move, records a step that changes
  // nothing that shows. Not measured: the same after an Undo, which
  // records nothing here and keeps what Repeat gives back.
  test.each<[string, string[], boolean]>([
    ['without an Undo', [...BOX, 'line:100,140,30,0'], true],
    ['after an Undo', UNDONE, false],
  ])('records a Shift click on a box %s', async (_name, steps, records) => {
    const scene = createScene();
    await runAll(scene, steps);
    const commit = jest.spyOn(
      scene.drawingContext.history as History,
      'commit',
    );
    await runAll(scene, ['at:110,105', 'keydown:shift', 'down', 'up']);

    expect(commit.mock.calls.length > 0).toBe(records);
  });

  // Measured in Windows 95 Paint, only for a drag with Ctrl that has
  // moved: after an Undo, the cancel brings back the undone step, see
  // SelectTool.cancelCopy(). Not measured: a press without a key cancelled
  // before the first move after an Undo, which brings back nothing here.
  test.each<[string, boolean]>([
    ['at:110,105|keydown:ctrl|down|move:10,0|keyup:ctrl|key:esc|up', true],
    ['at:110,105|down|key:esc|up', false],
  ])('brings back the undone step for %s', async (drag, redoes) => {
    const scene = createScene();
    await runAll(scene, UNDONE);
    const redo = jest.spyOn(scene.drawingContext.history as History, 'redo');
    await runAll(scene, drag.split('|'));

    expect(redo.mock.calls.length > 0).toBe(redoes);
  });
});

describe('SelectTool and an emptied paste put down at the press', () => {
  // Not measured: a pasted box emptied, clicked without a key, which clears
  // the Shift before, and dragged with Ctrl: the press puts nothing down
  // and records a step, and the first move records none of its own.
  test('records one step for the press and the drag', async () => {
    const scene = createScene();
    await runAll(scene, [
      'diag:100,100,20',
      'drag:100,100,39,29',
      'key:ctrl-c',
      'key:ctrl-v',
      ...['at:15,15', 'keydown:shift', 'down', 'up', 'keyup:shift'],
      ...['at:15,15', 'click'],
    ]);
    const commit = jest.spyOn(
      scene.drawingContext.history as History,
      'commit',
    );
    await runAll(scene, [
      'at:15,15',
      'keydown:ctrl',
      'down',
      'move:20,0',
      'up',
      'keyup:ctrl',
    ]);

    expect(commit).toHaveBeenCalledTimes(1);
  });
});

describe('SelectTool and a click on a handle', () => {
  // Measured in Windows 95 Paint: a click on a handle without a move
  // changes nothing that shows, but lifts the box with a step. After Esc,
  // the first and the second Undo change nothing that shows, the third
  // takes back the line; Undo at once lets go of the box, Repeat is
  // enabled, and the second Undo changes nothing that shows either.
  test.each([
    ['Esc', ['key:esc']],
    ['Undo at once', []],
  ])('lifts the box with a step, then %s', async (_name, end) => {
    const scene = createScene();
    await runAll(scene, [
      'diag:100,100,20',
      'line:100,140,30,0',
      'drag:100,100,39,29',
    ]);
    const before = scene.picture.rows;
    await runAll(scene, ['at:140,115', 'down', 'up', ...end]);
    const shown = [1, 2, 3].map(() => {
      runStep(scene, 'key:ctrl-z');
      const { drawingContext, picture } = scene;
      const redo = new RedoAction().canExecute(drawingContext) ? 'R' : '-';
      return `${picture.rows[140][110]}${drawingContext.selection ? 'S' : '-'}${redo}`;
    });

    expect(scene.picture.rows[100]).toBe(before[100]);
    expect(shown).toEqual(['#-R', '#-R', '.-R']);
  });
});

describe('SelectTool and a floating box clicked with a key', () => {
  const MOVED = [
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
    'drag:110,105,10,0',
  ];

  // Measured in Windows 95 Paint, with the Shift before clear: a press
  // with Ctrl on a moved box, released without a move, puts it down where
  // it floats as one step, and the box stays floating; a press with Shift
  // does the same and records a step more that changes nothing that
  // shows. The second Undo with Ctrl, the third with Shift, gives back
  // the picture before the move.
  test.each<[string, number]>([
    ['ctrl', 1],
    ['shift', 2],
  ])('puts the box down with %s', async (key, steps) => {
    const scene = createScene();
    await runAll(scene, MOVED.slice(0, 3));
    const before = scene.picture.rows;
    await runAll(scene, MOVED.slice(3));
    const commit = jest.spyOn(
      scene.drawingContext.history as History,
      'commit',
    );
    await runAll(scene, ['at:125,110', `keydown:${key}`, 'down', 'up']);
    await runAll(scene, [`keyup:${key}`]);

    expect(commit).toHaveBeenCalledTimes(steps);
    expect(scene.drawingContext.selection?.pixels).toBeTruthy();
    expect(scene.picture.rows[100][110]).toBe('#');
    for (let undo = 0; undo <= steps; undo++) {
      runStep(scene, 'key:ctrl-z');
    }
    expect(scene.picture.rows).toEqual(before);
  });

  // Measured in Windows 95 Paint: the click outside lets go of the box put
  // down by the click with Shift without a step, see letGoAtPress(), and
  // of the box put down by the click with Ctrl with one.
  test.each<[string, number]>([
    ['ctrl', 1],
    ['shift', 0],
  ])('records the let-go of the box clicked with %s', async (key, steps) => {
    const scene = createScene();
    await runAll(scene, MOVED);
    await runAll(scene, ['at:125,110', `keydown:${key}`, 'down', 'up']);
    await runAll(scene, [`keyup:${key}`]);
    const commit = jest.spyOn(
      scene.drawingContext.history as History,
      'commit',
    );
    await runAll(scene, ['at:250,200', 'click']);

    expect(commit).toHaveBeenCalledTimes(steps);
  });
});

describe('SelectTool and an emptied paste changed by a command', () => {
  // Measured in Windows 95 Paint for Flip horizontal, a horizontal stretch
  // to 150 % and Invert Colors: the box shows its pixels again, changed,
  // and the click outside puts nothing down. Not measured: Rotate and
  // Skew, which do the same here.
  test.each(['flip:horizontal', 'stretch:150,100', 'key:ctrl-i', 'rotate:90'])(
    'puts nothing down after %s',
    async (command) => {
      const scene = createScene();
      await runAll(scene, [
        'diag:100,100,20',
        'drag:100,100,39,29',
        'key:ctrl-c',
        'key:ctrl-v',
        ...['at:15,15', 'keydown:shift', 'down', 'up', 'keyup:shift'],
        command,
      ]);
      const before = scene.picture.rows;

      expect(scene.drawingContext.selection?.hidden).toBeUndefined();
      await runAll(scene, ['at:300,300', 'click']);
      expect(scene.picture.rows).toEqual(before);
    },
  );
});

describe('SelectTool and a click inside an emptied box', () => {
  const PASTE = [
    'secondary:yellow',
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
    'key:ctrl-c',
    'key:ctrl-v',
    ...['at:15,15', 'keydown:shift', 'down', 'up', 'keyup:shift'],
  ];
  const BOX = [
    'flag:shift',
    'secondary:yellow',
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
    ...['at:140,115', 'down', 'move:10,0', 'up'],
    ...['at:110,105', 'keydown:shift', 'down', 'up', 'keyup:shift'],
  ];
  const CLICKS: Record<string, string[]> = {
    plain: ['down', 'up'],
    Ctrl: ['keydown:ctrl', 'down', 'up', 'keyup:ctrl'],
    Shift: ['keydown:shift', 'down', 'up', 'keyup:shift'],
  };

  /**
   * Returns the pictures after the click outside and after three Undos.
   */
  async function walk(steps: string[]): Promise<string[][]> {
    const scene = createScene();
    await runAll(scene, [...steps, 'at:290,230', 'click']);
    const pictures = [scene.picture.rows];
    for (let count = 0; count < 3; count++) {
      runStep(scene, 'key:ctrl-z');
      pictures.push(scene.picture.rows);
    }
    return pictures;
  }

  // Measured in Windows 95 Paint: a click without a move inside an
  // emptied box shows nothing of it. Without a key and with Ctrl, the box
  // is emptied no more, and the click outside puts it down; with Shift it
  // stays emptied, and the click outside puts nothing down. The steps are
  // in the scenes of win95-select-modifiers.txt.
  test.each([
    ['paste', 'plain', PASTE, 'at:15,15', false],
    ['paste', 'Ctrl', PASTE, 'at:15,15', false],
    ['paste', 'Shift', PASTE, 'at:15,15', true],
    ['box', 'plain', BOX, 'at:110,105', false],
    ['box', 'Ctrl', BOX, 'at:110,105', false],
    ['box', 'Shift', BOX, 'at:110,105', true],
  ])(
    'shows nothing of an emptied %s at a %s click',
    async (_kind, click, steps, at, staysEmptied) => {
      const scene = createScene();
      await runAll(scene, [...steps, at, ...CLICKS[click]]);

      expect(!!scene.drawingContext.selection?.emptied).toBe(staysEmptied);
      expect(scene.drawingContext.selection?.hidden).toBe(true);
      const [clicked] = await walk([...steps, at, ...CLICKS[click]]);
      const [alone] = await walk(steps);
      expect(clicked.join('\n') === alone.join('\n')).toBe(staysEmptied);
    },
  );
});

describe('SelectTool and the hole of an emptied box', () => {
  const BOX = [
    'flag:shift',
    'secondary:yellow',
    'diag:100,100,20',
    'line:100,140,30,0',
    'drag:100,100,39,29',
    ...['at:140,115', 'down', 'move:10,0', 'up'],
    ...['at:110,105', 'keydown:shift', 'down', 'up', 'keyup:shift'],
  ];
  const DRAGS: Record<string, string[]> = {
    plain: ['at:110,105', 'down', 'move:30,30', 'up'],
    Ctrl: ['at:110,105', 'keydown:ctrl', 'down', 'move:30,30', 'up'],
    Shift: ['at:110,105', 'keydown:shift', 'down', 'move:30,30', 'up'],
  };
  // The same drags from where the drag with Shift left the box.
  const AFTER: Record<string, string[]> = {
    plain: ['at:140,135', 'down', 'move:10,10', 'up'],
    Ctrl: ['at:140,135', 'keydown:ctrl', 'down', 'move:10,10', 'up'],
  };

  // Measured in Windows 95 Paint: Del after the drag with Shift of an
  // emptied box that is no paste records the hole as it was before the
  // trail, also after a further drag without a key or with Ctrl and after
  // the plus key, see keepStaleHole(). Not measured: the drags without a
  // key and with Ctrl alone, which keep nothing here.
  test.each([
    ['plain', [DRAGS.plain], false],
    ['Ctrl', [DRAGS.Ctrl], false],
    ['Shift', [DRAGS.Shift], true],
    ['Shift and a plain', [DRAGS.Shift, ['keyup:shift'], AFTER.plain], true],
    ['Shift and a Ctrl', [DRAGS.Shift, ['keyup:shift'], AFTER.Ctrl], true],
    [
      'Shift and a plus key',
      [DRAGS.Shift, ['keyup:shift', 'key:kp_add']],
      true,
    ],
  ])('keeps the hole for Del after a %s drag', async (_name, drags, keeps) => {
    const scene = createScene();
    await runAll(scene, [...BOX, ...drags.flat()]);

    expect(!!scene.drawingContext.selection?.staleHole).toBe(keeps);
  });

  // Measured in Windows 95 Paint: Del and Cut after the drag with Shift of
  // an emptied paste record the rectangle of the last box lifted before,
  // one column and one row larger; with none, they record nothing that
  // shows, and the first Undo takes the whole trail.
  test.each([
    ['without a lift', 'key:delete', false],
    ['without a lift', 'key:ctrl-x', false],
    ['after a lift', 'key:delete', true],
    ['after a lift', 'key:ctrl-x', true],
  ])(
    'records the last lift %s at %s of an emptied paste',
    async (_, key, lifted) => {
      const scene = createScene();
      const lift = ['drag:60,30,29,19', 'at:70,35', 'down', 'move:4,0', 'up'];
      await runAll(scene, [
        ...(lifted ? [...lift, 'at:250,200', 'click'] : []),
        'secondary:yellow',
        'diag:100,100,20',
        'drag:100,100,39,29',
      ]);
      const { context } = scene.drawingContext;
      const before = context?.getImageData(0, 0, 300, 240).data;
      await runAll(scene, [
        'key:ctrl-c',
        'key:ctrl-v',
        ...['at:15,15', 'keydown:shift', 'down', 'up', 'keyup:shift'],
        ...['at:15,15', 'keydown:shift', 'down', 'move:150,150', 'up'],
        ...['keyup:shift', key, 'at:250,200', 'click', 'key:ctrl-z'],
      ]);
      const after = context?.getImageData(0, 0, 300, 240).data;

      const changed = (x: number, y: number) =>
        [0, 1, 2, 3].some(
          (i) =>
            before?.[(y * 300 + x) * 4 + i] !== after?.[(y * 300 + x) * 4 + i],
        );
      // The trail crosses the rectangle of the lift and leaves it again.
      expect(changed(61, 31)).toBe(false);
      expect(changed(90, 50)).toBe(false);
      expect(changed(120, 120)).toBe(lifted);
    },
  );

  // A box that keeps its pixels in the picture is no lift, see
  // liftSelection().
  test.each([
    [
      'a drag with Ctrl',
      ['at:110,105', 'keydown:ctrl', 'down', 'move:10,0', 'up'],
    ],
    ['the plus key', ['key:kp_add']],
  ])('remembers no lift for %s', async (_name, steps) => {
    const scene = createScene();
    await runAll(scene, ['diag:100,100,20', 'drag:100,100,39,29', ...steps]);

    expect(scene.drawingContext.selection?.pixels).toBeTruthy();
    expect(scene.drawingContext.lastLift.box).toBeUndefined();
  });

  // The rectangle of a box lifted by a drag, see keepStaleHole().
  test('remembers the rectangle of a box lifted by a drag', async () => {
    const scene = createScene();
    await runAll(scene, [
      'drag:60,30,29,19',
      'at:70,35',
      'down',
      'move:4,0',
      'up',
    ]);
    const { lastLift } = scene.drawingContext;

    expect(lastLift.box).toEqual({ x: 60, y: 30, width: 30, height: 20 });
  });

  // Not measured: a handle and the commands of the Image menu after the
  // trail, which forget the hole kept here, see keepStaleHole().
  test.each([
    ['a handle', ['at:180,145', 'down', 'up']],
    ['Flip horizontal', ['flip:horizontal']],
    ['Stretch', ['stretch:200,100']],
    ['Invert Colors', ['key:ctrl-i']],
  ])('forgets the hole kept at %s', async (_name, steps) => {
    const scene = createScene();
    await runAll(scene, [...BOX, ...DRAGS.Shift, 'keyup:shift']);
    expect(scene.drawingContext.selection?.staleHole).toBeTruthy();
    await runAll(scene, steps);

    expect(scene.drawingContext.selection?.staleHole).toBeUndefined();
    expect(scene.drawingContext.lastLift.box).toBeTruthy();
  });

  // A second press with Shift keeps the kind of the emptied box. Not
  // measured: that second press itself.
  test('keeps an emptied paste a paste at a second press with Shift', async () => {
    const scene = createScene();
    await runAll(scene, [
      'secondary:yellow',
      'diag:100,100,20',
      'drag:100,100,39,29',
      'key:ctrl-c',
      'key:ctrl-v',
      ...['at:15,15', 'keydown:shift', 'down', 'up', 'keyup:shift'],
      ...['at:15,15', 'keydown:shift', 'down', 'up', 'keyup:shift'],
    ]);

    expect(scene.drawingContext.selection?.emptied).toBe('paste');
  });
});

describe('SelectTool and the colors a scaled box draws, as measured in Windows 95 Paint', () => {
  test.each(
    readFixture('win95-select-scaled-colors.txt').map(
      ([name, part, before, steps, after]): [
        string,
        string,
        string[],
        string,
        string[],
      ] => [name, part, parseRows(before), steps, parseRows(after)],
    ),
  )(
    'acts like Windows 95: %s',
    async (_name, part, before, steps, expected) => {
      const box = part.split(',').map(Number);
      const [left, top, width, height] = box;
      const scene = createScene({
        width: Math.max(SCENE_SIZE.width, left + width),
        height: Math.max(SCENE_SIZE.height, top + height),
      });
      drawRows(scene.picture, before, box);
      scene.drawingContext.history?.commit();

      await runAll(scene, steps.split('|'));

      expect(readPart(scene.picture.rows, box, expected)).toEqual(expected);
    },
  );
});

// Measured in Windows 95 Paint, with the transparent option: the light
// pixels of a stretched box show again as soon as it moves after a press
// inside of it; after the press alone they do not show yet.
describe('SelectTool and the light pixels of a stretched box while it is held', () => {
  test.each<[string, Record<string, unknown> | undefined]>([
    ['down', { light: true, pressed: true }],
    ['down|move:10,0', undefined],
  ])('after %s', async (held, expected) => {
    const scene = createScene();
    await runAll(
      scene,
      `option:transparent|drag:97,96,150,17|at:172,115|down|move:0,20|up|at:130,104|${held}`.split(
        '|',
      ),
    );

    const state = scene.drawingContext.selection?.leftOutLight;
    if (expected) {
      expect(state).toMatchObject(expected);
    } else {
      expect(state).toBeUndefined();
    }
  });
});

/**
 * Paints the given rows of symbols into the picture from the corner of the
 * given part.
 */
function drawRows(picture: Picture, rows: string[], [left, top]: number[]) {
  rows.forEach((row, y) => {
    [...row].forEach((symbol, x) => {
      picture.fillStyle = palette[symbol];
      picture.fillRect(left + x, top + y, 1, 1);
    });
  });
}
