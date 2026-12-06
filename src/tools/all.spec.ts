import {
  AIRBRUSH,
  BRUSH,
  CURVE,
  ELLIPSE,
  ERASER,
  FILL,
  LINE,
  MAGNIFIER,
  PENCIL,
  PICK_COLOR,
  POLYGON,
  RECTANGLE,
  ROUNDED_RECTANGLE,
  SELECT,
  TEXT,
} from './all';

// The Fill With Color tool loads a library that needs a browser.
jest.mock('q-floodfill', () => ({}));

// Measured in Windows 95 Paint with the plus and the minus key of the numeric
// keypad.
describe('the size of a tool that the plus and the minus key change', () => {
  test.each([
    ['Line', LINE],
    ['Curve', CURVE],
    ['Rectangle', RECTANGLE],
    ['Polygon', POLYGON],
    ['Ellipse', ELLIPSE],
    ['Rounded Rectangle', ROUNDED_RECTANGLE],
  ])('is the line width for the %s tool', (_name, tool) => {
    expect(tool.size).toBe('line-width');
  });

  test.each([
    ['Pencil', PENCIL, 'pencil'],
    ['Brush', BRUSH, 'brush'],
    ['Eraser', ERASER, 'eraser'],
    ['Airbrush', AIRBRUSH, 'airbrush'],
  ])('is a size of its own for the %s', (_name, tool, size) => {
    expect(tool.size).toBe(size);
  });

  test.each([
    ['Select', SELECT],
    ['Fill With Color', FILL],
    ['Pick Color', PICK_COLOR],
    ['Magnifier', MAGNIFIER],
    ['Text', TEXT],
  ])('does not exist for the %s tool', (_name, tool) => {
    expect(tool.size).toBeUndefined();
  });
});
