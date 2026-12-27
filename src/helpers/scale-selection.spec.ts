import type { DrawingContext } from '../models/drawing-context';
import type { Box } from '../models/selection';
import { parseRows, readFixture } from '../testing/fixtures';
import { palette, Picture } from '../testing/picture';
import {
  getScaledBox,
  getSelectionScaleStep,
  scaleSelection,
} from './scale-selection';
import { getFreeFormSelection } from './free-form';
import { letGoOfSelection, liftSelection } from './selection';

function toBox(text: string): Box {
  const [x, y, width, height] = text.split(',').map(Number);
  return { x, y, width, height };
}

/**
 * A scene measured in Windows 95 Paint: the symbol of the secondary color,
 * whether the box was moved before the keys, the box, the keys, the box
 * after every key and the picture before and after.
 */
type Win95Scale = [
  name: string,
  secondary: string,
  moved: string,
  box: Box,
  keys: string,
  boxes: Box[],
  before: string[],
  after: string[],
];

function readScenes(): Win95Scale[] {
  return readFixture('win95-select-scale.txt').map(
    ([name, secondary, moved, box, keys, boxes, before, after]) => [
      name,
      secondary,
      moved,
      toBox(box),
      keys,
      boxes.split(';').map(toBox),
      parseRows(before),
      parseRows(after),
    ],
  );
}

/**
 * A picture with the given box selected, and the preview above it.
 */
function createContext(
  rows: string[],
  secondary: string,
  selection: Box,
): DrawingContext {
  const picture = new Picture(rows);
  return {
    canvas: picture,
    context: picture,
    previewContext: new Picture(rows.map((row) => ' '.repeat(row.length))),
    colors: { primary: palette['#'], secondary: palette[secondary] },
    drawOpaque: true,
    selection: { ...selection },
    lastLift: {},
  } as unknown as DrawingContext;
}

function createEvent(
  code: string,
  key: string,
  options: Partial<KeyboardEvent> = {},
): KeyboardEvent {
  return {
    code,
    key,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    composedPath: () => [{ tagName: 'PAINT-APP' }],
    ...options,
  } as unknown as KeyboardEvent;
}

/**
 * The options of a key press that goes to a field of the given kind.
 */
function typedInto(tagName: string): Partial<KeyboardEvent> {
  return {
    composedPath: () => [{ tagName } as unknown as EventTarget],
  };
}

describe('getSelectionScaleStep', () => {
  // Measured in Windows 95 Paint.
  test.each([
    ['NumpadAdd', '+', 1],
    ['NumpadSubtract', '-', -1],
  ])('takes the key %s of the numeric keypad', (code, key, step) => {
    expect(getSelectionScaleStep(createEvent(code, key))).toBe(step);
  });

  // Measured in Windows 95 Paint.
  test.each<[string, Partial<KeyboardEvent>]>([
    ['Ctrl', { ctrlKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
    ['with the command key', { metaKey: true }],
  ])('ignores the keys of the keypad together with %s', (_key, options) => {
    expect(getSelectionScaleStep(createEvent('NumpadAdd', '+', options))).toBe(
      0,
    );
    expect(
      getSelectionScaleStep(createEvent('NumpadSubtract', '-', options)),
    ).toBe(0);
  });

  // Unlike Windows 95: the plus and the minus typed in the main block of the
  // keyboard scale the box as well, on whichever key the layout has them.
  test.each<[string, string, Partial<KeyboardEvent>, number]>([
    ['Equal', '+', { shiftKey: true }, 1],
    ['BracketRight', '+', {}, 1],
    ['Minus', '-', {}, -1],
    ['Slash', '-', {}, -1],
    ['Slash', '-', { shiftKey: true }, -1],
  ])(
    'takes the character typed with the key %s: %s',
    (code, key, options, step) => {
      expect(getSelectionScaleStep(createEvent(code, key, options))).toBe(step);
    },
  );

  // With Ctrl, plus and minus zoom the page in a browser, and keys typed
  // into a field belong to that field.
  test.each<[string, string, string, Partial<KeyboardEvent>]>([
    ['Equal', '+', 'with Ctrl', { ctrlKey: true, shiftKey: true }],
    ['BracketRight', '+', 'with Ctrl', { ctrlKey: true }],
    ['Minus', '-', 'with Ctrl', { ctrlKey: true }],
    ['BracketRight', '+', 'with Alt', { altKey: true }],
    ['Slash', '-', 'with Alt', { altKey: true }],
    ['Equal', '+', 'with the command key', { metaKey: true, shiftKey: true }],
    ['Minus', '-', 'with the command key', { metaKey: true }],
    ['BracketRight', '+', 'into a text field', typedInto('TEXTAREA')],
    ['Minus', '-', 'into a text field', typedInto('INPUT')],
  ])('ignores the key %s typed as %s %s', (code, key, _with, options) => {
    expect(getSelectionScaleStep(createEvent(code, key, options))).toBe(0);
  });

  test.each([
    ['Equal', '='],
    ['NumpadMultiply', '*'],
  ])('ignores the key %s typed as %s', (code, key) => {
    expect(getSelectionScaleStep(createEvent(code, key))).toBe(0);
  });
});

describe('getScaledBox', () => {
  // Measured in Windows 95 Paint: the box before, the key and the box after,
  // each as <x>,<y>,<width>,<height>.
  test.each([
    ['a square made larger', '60,40,30,30', 1, '45,25,60,60'],
    ['a square made smaller', '60,40,30,30', -1, '67,47,15,15'],
    ['an odd size made smaller', '300,150,31,31', -1, '307,157,16,16'],
    ['an odd size made larger', '100,60,15,15', 1, '93,53,30,30'],
    ['a wide box', '200,60,40,10', -1, '210,62,20,5'],
    ['a wide box of one row', '217,63,5,2', -1, '218,63,3,1'],
    ['a box of one row made larger', '218,63,3,1', 1, '217,63,6,2'],
    ['a tall box', '400,60,10,40', -1, '402,70,5,20'],
    ['a box of one pixel made larger', '314,164,1,1', 1, '314,164,2,2'],
    ['a box of one pixel made smaller', '314,164,1,1', -1, '314,164,1,1'],
    ['a box of two pixels made smaller', '314,164,2,2', -1, '314,164,1,1'],
  ])('%s: %s', (_name, box, step, expected) => {
    expect(getScaledBox(toBox(box), step)).toEqual(toBox(expected));
  });

  // Measured in Windows 95 Paint: the sizes of a box of 31 pixels after
  // six presses of minus and then seven of plus.
  test('halves a box down to one pixel and doubles it again', () => {
    let box: Box = { x: 300, y: 150, width: 31, height: 31 };
    const sizes = [];
    for (const step of [-1, -1, -1, -1, -1, -1, 1, 1, 1, 1, 1, 1, 1]) {
      box = getScaledBox(box, step);
      sizes.push(`${box.width} at ${box.x}`);
    }
    expect(sizes).toEqual([
      '16 at 307',
      '8 at 311',
      '4 at 313',
      '2 at 314',
      '1 at 314',
      '1 at 314',
      '2 at 314',
      '4 at 313',
      '8 at 311',
      '16 at 307',
      '32 at 299',
      '64 at 283',
      '128 at 251',
    ]);
  });
});

describe('scaleSelection', () => {
  test.each(readScenes())(
    'scales the box like Windows 95: %s, secondary color %s, box %s',
    (_name, secondary, moved, box, keys, boxes, before, after) => {
      const drawingContext = createContext(before, secondary, box);
      const { selection } = drawingContext;
      if (moved === 'moved' && selection) {
        // The box was dragged one pixel down before the keys.
        liftSelection(drawingContext, false);
        selection.y += 1;
      }

      const seen = [...keys].map((key) => {
        scaleSelection(drawingContext, key === '+' ? 1 : -1);
        const { x, y, width, height } = drawingContext.selection ?? {};
        return { x, y, width, height };
      });
      // Esc lets go of the box.
      letGoOfSelection(drawingContext);

      expect(seen).toEqual(boxes);
      expect((drawingContext.context as unknown as Picture).rows).toEqual(
        after,
      );
    },
  );

  // Measured in Windows 95 Paint: the picture keeps the pixels of a box
  // that has not been moved, the box floats above them.
  test('leaves no hole where a box was that has not been moved', () => {
    const drawingContext = createContext(
      ['......', '.#r#..', '.r#r..', '......'],
      'b',
      { x: 1, y: 1, width: 3, height: 2 },
    );

    scaleSelection(drawingContext, -1);

    expect((drawingContext.context as unknown as Picture).rows).toEqual([
      '......',
      '.#r#..',
      '.r#r..',
      '......',
    ]);
    expect(drawingContext.selection).toMatchObject({
      x: 1,
      y: 1,
      width: 2,
      height: 1,
    });
    expect(drawingContext.selection?.pixels).toBeDefined();
  });

  // Not measured: a box scaled by the plus key, which leaves out only the
  // secondary color with the transparent option, as a moved box does.
  // Measured in Windows 95 Paint: an area leaves out its light pixels.
  test('lets only a scaled area leave out its light pixels', () => {
    const rows = ['......', '.#r#..', '.r#r..', '......'];
    const box = createContext(rows, 'b', { x: 1, y: 1, width: 3, height: 2 });
    const area = createContext(rows, 'b', { x: 0, y: 0, width: 5, height: 4 });
    Object.assign(area, {
      selection: getFreeFormSelection([
        { x: 1, y: 1 },
        { x: 3, y: 1 },
        { x: 3, y: 2 },
      ]),
    });

    scaleSelection(box, 1);
    scaleSelection(area, 1);

    expect(box.selection?.leftOutLight).toBeUndefined();
    expect(area.selection?.leftOutLight).toMatchObject({ light: true });
  });

  test('does nothing without a selected box', () => {
    const drawingContext = { selection: null } as DrawingContext;
    expect(scaleSelection(drawingContext, 1)).toBe(false);
  });

  // A box of one pixel stays as it is with the minus key. Nothing is
  // stretched then: an area keeps the corners of its path, and with them the
  // pixels that the plus key brings back.
  test('leaves an area of one pixel as it is with the minus key', () => {
    const rows = Array.from({ length: 40 }, () => '.'.repeat(40));
    const drawingContext = createContext(
      rows,
      '.',
      getFreeFormSelection([
        { x: 10, y: 10 },
        { x: 20, y: 10 },
        { x: 10, y: 20 },
      ]),
    );
    for (let press = 0; press < 4; press++) {
      scaleSelection(drawingContext, -1);
    }
    const { selection } = drawingContext;
    expect(selection).toMatchObject({ width: 1, height: 1 });
    const path = selection?.path?.map(({ x, y }) => `${x},${y}`).join(';');

    expect(scaleSelection(drawingContext, -1)).toBe(true);

    expect(selection).toMatchObject({ width: 1, height: 1 });
    expect(selection?.path?.map(({ x, y }) => `${x},${y}`).join(';')).toBe(
      path,
    );
  });

  // Not measured as a limit, see LARGEST_SIZE.
  test('keeps a box that would get larger than 8192 pixels', () => {
    const selection = { x: 0, y: 0, width: 4097, height: 10 };
    const drawingContext = { selection } as DrawingContext;
    expect(scaleSelection(drawingContext, 1)).toBe(true);
    expect(selection).toEqual({ x: 0, y: 0, width: 4097, height: 10 });
  });
});
