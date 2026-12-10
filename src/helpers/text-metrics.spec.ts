import {
  getAverageCharacterWidth,
  getLineHeight,
  getSmallestTextBox,
  getTextFont,
} from './text-metrics';

const arial = { font: 'Arial', size: 16, bold: false, italic: false };

/**
 * A context whose characters have the given widths, and whose lines lie
 * the given distance apart, as long as it is set to Arial at 16 pixels: in
 * any other font it measures nothing.
 */
function createContext(
  widths: Record<string, number>,
  ascent?: number,
  descent?: number,
): CanvasRenderingContext2D {
  const context = {
    font: '',
    measureText: (text: string) => {
      const isArial = context.font === '16px "Arial"';
      return {
        width: isArial ? (widths[text] ?? 0) : 0,
        fontBoundingBoxAscent: isArial ? ascent : undefined,
        fontBoundingBoxDescent: isArial ? descent : undefined,
      };
    },
  };
  return context as unknown as CanvasRenderingContext2D;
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

describe('getLineHeight', () => {
  test('is the height of the font the text is set in', () => {
    expect(getLineHeight(createContext({}, 14.5, 3.8), arial)).toBeCloseTo(
      18.3,
    );
  });

  test('is estimated from the size without measurements of the font', () => {
    expect(getLineHeight(createContext({}), { ...arial, size: 10 })).toBe(12);
  });
});

describe('getAverageCharacterWidth', () => {
  // Only "e" (100 of 1000) and the space (166 of 1000) have a width.
  test.each<[Record<string, number>, number]>([
    [{ e: 30, ' ': 6 }, 4],
    // 3.4 and 3.6 pixels: the nearest whole pixel counts.
    [{ e: 34 }, 3],
    [{ e: 36 }, 4],
  ])('weights the letters %o by how often they occur', (widths, average) => {
    expect(getAverageCharacterWidth(createContext(widths), arial)).toBe(
      average,
    );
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
