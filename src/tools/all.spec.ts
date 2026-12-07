import {
  AIRBRUSH,
  BRUSH,
  CURVE,
  ELLIPSE,
  ERASER,
  FILL,
  FREE_FORM_SELECT,
  isEditingTool,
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

// Measured in Windows 95 Paint: the Pencil, one other tool and Pick Color or
// the Magnifier were chosen one after the other. After a click into the
// picture, either that other tool was chosen again or the Pencil.
describe('the tool that Pick Color and the Magnifier go back to', () => {
  test.each([
    ['Eraser', ERASER],
    ['Fill With Color', FILL],
    ['Pencil', PENCIL],
    ['Brush', BRUSH],
    ['Airbrush', AIRBRUSH],
    ['Line', LINE],
    ['Curve', CURVE],
    ['Rectangle', RECTANGLE],
    ['Polygon', POLYGON],
    ['Ellipse', ELLIPSE],
    ['Rounded Rectangle', ROUNDED_RECTANGLE],
  ])('can be the %s tool', (_name, tool) => {
    expect(isEditingTool(tool)).toBe(true);
  });

  test.each([
    ['Free-Form Select', FREE_FORM_SELECT],
    ['Select', SELECT],
    ['Text', TEXT],
    ['Pick Color', PICK_COLOR],
    ['Magnifier', MAGNIFIER],
  ])('is never the %s tool', (_name, tool) => {
    expect(isEditingTool(tool)).toBe(false);
  });
});
