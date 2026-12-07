import { colorToRgb } from './color-to-rgb';

describe('colorToRgb', () => {
  test.each([
    ['a color of the default palette', '#808040', { r: 128, g: 128, b: 64 }],
    ['a color of the color picker', '#ff8040', { r: 255, g: 128, b: 64 }],
    ['a color of Pick Color', 'rgb(255 128 64)', { r: 255, g: 128, b: 64 }],
    ['a color with short numbers', 'rgb(0 7 12)', { r: 0, g: 7, b: 12 }],
    ['a color with commas', 'rgb(1, 2, 3)', { r: 1, g: 2, b: 3 }],
  ])('parses %s', (_description, color, expected) => {
    expect(colorToRgb(color)).toEqual(expected);
  });

  test.each(['red', 'rgb(1 2)', 'hsl(0 100% 50%)', ''])(
    'rejects "%s"',
    (color) => {
      expect(() => colorToRgb(color)).toThrow('Unknown color format.');
    },
  );
});
