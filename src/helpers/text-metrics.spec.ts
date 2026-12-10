import {
  getAverageCharacterWidth,
  getSmallestTextBox,
  getTextFont,
} from './text-metrics';

const arial = { font: 'Arial', size: 16, bold: false, italic: false };

/**
 * A context whose characters have the given widths, and whose lines lie
 * the given distance apart.
 */
function createContext(
  widths: Record<string, number>,
  ascent?: number,
  descent?: number,
): CanvasRenderingContext2D {
  return {
    font: '',
    measureText: (text: string) => ({
      width: widths[text] ?? 0,
      fontBoundingBoxAscent: ascent,
      fontBoundingBoxDescent: descent,
    }),
  } as unknown as CanvasRenderingContext2D;
}

describe('getTextFont', () => {
  test.each([
    [{ bold: false, italic: false }, '16px "Arial"'],
    [{ bold: true, italic: false }, 'bold 16px "Arial"'],
    [{ bold: true, italic: true }, 'italic bold 16px "Arial"'],
  ])('describes the style %o', (style, font) => {
    expect(getTextFont({ ...arial, ...style })).toBe(font);
  });
});

describe('getAverageCharacterWidth', () => {
  test('weights the letters by how often they occur', () => {
    // Only "e" (100 of 1000) and the space (166 of 1000) have a width.
    const context = createContext({ e: 30, ' ': 6 });
    expect(getAverageCharacterWidth(context, arial)).toBe(4);
  });
});

describe('getSmallestTextBox', () => {
  // Measured in Windows 95 Paint: the smallest box is five average
  // characters wide and one line high, 40 by 19 with Arial 12.
  test('is five average characters wide and one line high', () => {
    const context = createContext({ e: 80 }, 14.5, 3.8);
    expect(getSmallestTextBox(context, arial)).toEqual({
      width: 40,
      height: 19,
    });
  });

  test('estimates the line without measurements of the font', () => {
    const context = createContext({ e: 80 });
    expect(getSmallestTextBox(context, arial).height).toBe(20);
  });
});
