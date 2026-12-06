import type { DrawingContext } from '../models/drawing-context';
import type { ToolSize } from '../models/tool-definition';
import { changeToolSize, getToolSizeStep } from './change-tool-size';

function createContext(size?: ToolSize): DrawingContext {
  return {
    lineWidth: 1,
    eraserSize: 8,
    airbrushSize: 9,
    brush: { type: 'circle', size: 4 },
    tool: { size },
  } as DrawingContext;
}

function createEvent(
  code: string,
  options: Partial<KeyboardEvent> = {},
  target: Partial<HTMLElement> = { tagName: 'PAINT-APP' },
): KeyboardEvent {
  return {
    code,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    composedPath: () => [target],
    ...options,
  } as unknown as KeyboardEvent;
}

// All of this is measured in Windows 95 Paint.
describe('getToolSizeStep', () => {
  test.each([
    ['NumpadAdd', 1],
    ['NumpadSubtract', -1],
  ])('makes the tool one pixel larger or smaller: %s', (code, step) => {
    expect(getToolSizeStep(createEvent(code))).toBe(step);
  });

  test.each([
    'Equal',
    'Minus',
    'BracketRight',
    'Slash',
    'NumpadMultiply',
    'NumpadEnter',
  ])(
    'ignores other keys, also plus and minus of the main block: %s',
    (code) => {
      expect(getToolSizeStep(createEvent(code))).toBe(0);
    },
  );

  test.each<[string, Partial<KeyboardEvent>]>([
    ['Ctrl', { ctrlKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
    ['the command key', { metaKey: true }],
  ])('ignores the keys of the keypad together with %s', (_key, options) => {
    expect(getToolSizeStep(createEvent('NumpadAdd', options))).toBe(0);
    expect(getToolSizeStep(createEvent('NumpadSubtract', options))).toBe(0);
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
