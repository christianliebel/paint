import type { DrawingContext } from '../models/drawing-context';
import type { ToolSize } from '../models/tool-definition';
import {
  changeToolSize,
  getToolSize,
  getToolSizeStep,
} from './change-tool-size';

function createContext(size?: ToolSize): DrawingContext {
  return {
    lineWidth: 1,
    pencilSize: 1,
    eraserSize: 8,
    airbrushSize: 9,
    brush: { type: 'circle', size: 4 },
    tool: { size },
  } as DrawingContext;
}

/**
 * The characters the keys of the numeric keypad type.
 */
const KEYPAD_CHARACTERS: Record<string, string> = {
  NumpadAdd: '+',
  NumpadSubtract: '-',
  NumpadMultiply: '*',
  NumpadEnter: 'Enter',
};

function createEvent(
  code: string,
  options: Partial<KeyboardEvent> = {},
  target: Partial<HTMLElement> = { tagName: 'PAINT-APP' },
): KeyboardEvent {
  return {
    code,
    key: KEYPAD_CHARACTERS[code] ?? '',
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    composedPath: () => [target],
    ...options,
  } as unknown as KeyboardEvent;
}

describe('getToolSizeStep', () => {
  // Measured in Windows 95 Paint.
  test.each([
    ['NumpadAdd', 1],
    ['NumpadSubtract', -1],
  ])('makes the tool one pixel larger or smaller: %s', (code, step) => {
    expect(getToolSizeStep(createEvent(code))).toBe(step);
  });

  // Measured in Windows 95 Paint.
  test.each<[string, Partial<KeyboardEvent>]>([
    ['Ctrl', { ctrlKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
    ['the command key', { metaKey: true }],
  ])('ignores the keys of the keypad together with %s', (_key, options) => {
    expect(getToolSizeStep(createEvent('NumpadAdd', options))).toBe(0);
    expect(getToolSizeStep(createEvent('NumpadSubtract', options))).toBe(0);
  });

  test.each(['NumpadMultiply', 'NumpadEnter'])(
    'ignores the other keys of the keypad: %s',
    (code) => {
      expect(getToolSizeStep(createEvent(code))).toBe(0);
    },
  );

  // Not as in Windows 95, where these keys do nothing: many keyboards have no
  // numeric keypad. Where plus and minus are depends on the keyboard layout.
  test.each<[string, string, string, boolean, number]>([
    ['plus of a German keyboard', 'BracketRight', '+', false, 1],
    ['plus of an American keyboard', 'Equal', '+', true, 1],
    ['minus of a German keyboard', 'Slash', '-', false, -1],
    ['minus of an American keyboard', 'Minus', '-', false, -1],
  ])(
    'accepts a character typed in the main block: %s',
    (_name, code, key, shiftKey, step) => {
      expect(getToolSizeStep(createEvent(code, { key, shiftKey }))).toBe(step);
    },
  );

  test.each<[string, string, string, boolean]>([
    ['the equals sign', 'Equal', '=', false],
    ['the underscore', 'Minus', '_', true],
    ['the asterisk', 'BracketRight', '*', true],
    ['a letter', 'KeyP', 'p', false],
  ])(
    'ignores other characters typed in the main block: %s',
    (_name, code, key, shiftKey) => {
      expect(getToolSizeStep(createEvent(code, { key, shiftKey }))).toBe(0);
    },
  );

  // Ctrl with plus or minus zooms the page in a browser.
  test.each<[string, Partial<KeyboardEvent>]>([
    ['Ctrl', { ctrlKey: true }],
    ['Alt', { altKey: true }],
    ['the command key', { metaKey: true }],
  ])('ignores a typed plus or minus together with %s', (_key, options) => {
    const plus = createEvent('BracketRight', { key: '+', ...options });
    const minus = createEvent('Minus', { key: '-', ...options });

    expect(getToolSizeStep(plus)).toBe(0);
    expect(getToolSizeStep(minus)).toBe(0);
  });

  test.each<[string, Partial<HTMLElement>]>([
    ['an input', { tagName: 'INPUT' }],
    ['a text area', { tagName: 'TEXTAREA' }],
    ['a drop-down list', { tagName: 'SELECT' }],
    ['editable text', { tagName: 'DIV', isContentEditable: true }],
  ])('leaves a key that is typed into %s to that field', (_field, target) => {
    expect(getToolSizeStep(createEvent('NumpadAdd', {}, target))).toBe(0);
  });
});

// All of this is measured in Windows 95 Paint.
describe('changeToolSize', () => {
  test('changes the line width, which the tools that draw with it share', () => {
    const drawingContext = createContext('line-width');
    drawingContext.lineWidth = 5;

    expect(changeToolSize(drawingContext, 1)).toBe(true);
    expect(drawingContext.lineWidth).toBe(6);

    expect(changeToolSize(drawingContext, -1)).toBe(true);
    expect(changeToolSize(drawingContext, -1)).toBe(true);
    expect(drawingContext.lineWidth).toBe(4);
    expect(drawingContext.eraserSize).toBe(8);
  });

  test('changes the size of the Pencil, which the tool box does not offer', () => {
    const drawingContext = createContext('pencil');

    expect(changeToolSize(drawingContext, 1)).toBe(true);
    expect(changeToolSize(drawingContext, 1)).toBe(true);

    expect(drawingContext.pencilSize).toBe(3);
    expect(drawingContext.lineWidth).toBe(1);
  });

  test('changes the size of the Brush and keeps its shape', () => {
    const drawingContext = createContext('brush');
    drawingContext.brush = { type: 'forward-diagonal', size: 8 };

    expect(changeToolSize(drawingContext, 1)).toBe(true);

    expect(drawingContext.brush).toEqual({ type: 'forward-diagonal', size: 9 });
    expect(drawingContext.lineWidth).toBe(1);
  });

  test('changes the size of the Eraser', () => {
    const drawingContext = createContext('eraser');

    expect(changeToolSize(drawingContext, 1)).toBe(true);

    expect(drawingContext.eraserSize).toBe(9);
    expect(drawingContext.lineWidth).toBe(1);
  });

  test('changes the size of the Airbrush', () => {
    const drawingContext = createContext('airbrush');

    expect(changeToolSize(drawingContext, -1)).toBe(true);

    expect(drawingContext.airbrushSize).toBe(8);
  });

  test.each<[string, ToolSize, (context: DrawingContext) => number, number]>([
    ['the line width', 'line-width', ({ lineWidth }) => lineWidth, 1],
    ['the size of the Pencil', 'pencil', ({ pencilSize }) => pencilSize, 1],
    ['the size of the Brush', 'brush', ({ brush }) => brush.size, 1],
    ['the size of the Eraser', 'eraser', ({ eraserSize }) => eraserSize, 1],
    [
      'the size of the Airbrush',
      'airbrush',
      (context) => context.airbrushSize,
      2,
    ],
  ])(
    'does not make %s smaller than its smallest size',
    (_name, size, getSize, smallest) => {
      const drawingContext = createContext(size);

      for (let press = 0; press < 12; press++) {
        expect(changeToolSize(drawingContext, -1)).toBe(true);
      }

      expect(getSize(drawingContext)).toBe(smallest);
    },
  );

  test('goes beyond the sizes the tool box offers', () => {
    const drawingContext = createContext('line-width');

    for (let press = 0; press < 149; press++) {
      changeToolSize(drawingContext, 1);
    }

    expect(drawingContext.lineWidth).toBe(150);
  });

  test('changes nothing while a tool without such a size is selected', () => {
    const drawingContext = createContext();
    const before = JSON.stringify(drawingContext);

    expect(changeToolSize(drawingContext, 1)).toBe(false);

    expect(JSON.stringify(drawingContext)).toBe(before);
  });
});

describe('getToolSize', () => {
  test.each<[ToolSize, string]>([
    ['line-width', '1'],
    ['pencil', '1'],
    ['brush', 'circle 4'],
    ['eraser', '8'],
    ['airbrush', '9'],
  ])('tells what the selected tool draws with: %s', (size, expected) => {
    expect(getToolSize(createContext(size))).toBe(expected);
  });

  test('changes with the size and with the shape of the Brush', () => {
    const drawingContext = createContext('brush');
    const before = getToolSize(drawingContext);

    changeToolSize(drawingContext, 1);
    const larger = getToolSize(drawingContext);
    drawingContext.brush = { type: 'square', size: 5 };

    expect(larger).not.toBe(before);
    expect(getToolSize(drawingContext)).not.toBe(larger);
  });

  test('has nothing to tell for a tool without such a size', () => {
    expect(getToolSize(createContext())).toBe('');
  });
});
