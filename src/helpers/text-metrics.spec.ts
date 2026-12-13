import { readFixture } from '../testing/fixtures';
import {
  getAverageCharacterWidth,
  getFontPixels,
  getLinePitch,
  getSmallestTextBox,
  getTextFont,
} from './text-metrics';

const arial = { font: 'Arial', size: 12, bold: false, italic: false };

/**
 * How high Arial reaches above and below its baseline, for each pixel of
 * its size: 1854 and 434 of its 2048 units.
 */
const ARIAL_HEIGHT = { ascent: 1854 / 2048, descent: 434 / 2048 };

/**
 * Lines of text measured in Windows 95 Paint: the font, the size in points,
 * the pitch, the first and the last row of a capital H and its first
 * column.
 */
const measured = readFixture('win95-text-lines.txt').map(
  ([font, ...numbers]) => ({
    font: font.split('_').join(' '),
    size: Number(numbers[0]),
    pitch: Number(numbers[1]),
    bottom: Number(numbers[3]),
  }),
);

/**
 * A context that measures Arial as the browser does: its characters have
 * the given widths at any size, and its height grows with the size of the
 * font it is set to. Without a height of the font it measures none.
 */
function createContext(
  widths?: Record<string, number>,
  height: { ascent: number; descent: number } | null = ARIAL_HEIGHT,
): CanvasRenderingContext2D {
  const context = {
    font: '',
    measureText: (text: string) => {
      const pixels = Number(context.font.split('px')[0].split(' ').pop());
      return {
        width: widths?.[text] ?? 0,
        fontBoundingBoxAscent: height ? height.ascent * pixels : undefined,
        fontBoundingBoxDescent: height ? height.descent * pixels : undefined,
      };
    },
  };
  return context as unknown as CanvasRenderingContext2D;
}

describe('getLinePitch', () => {
  // Measured in Windows 95 Paint with four fonts: four thirds of the size
  // and three pixels. Where Windows 95 had less, it had one or two pixels
  // less.
  test('gives the pitches of Windows 95 Paint', () => {
    const differences = measured
      .filter(({ size, pitch }) => getLinePitch(size) !== pitch)
      .map(({ font, size, pitch }) => [
        `${font} ${size}`,
        getLinePitch(size) - pitch,
      ]);
    expect(differences).toEqual([
      ['Arial 20', 2],
      ['Arial 36', 1],
      ['Abadi MT Condensed Light 18', 1],
      ['Courier New 12', 1],
      ['Courier New 24', 2],
      ['Times New Roman 72', 1],
      ['Arial 13', 1],
    ]);
    expect(measured).toHaveLength(47);
  });

  test.each([
    [8, 14],
    [12, 19],
    [24, 35],
    [72, 99],
  ])('is %i pixels at %i points', (points, pitch) => {
    expect(getLinePitch(points)).toBe(pitch);
  });
});

describe('getFontPixels', () => {
  // Measured in Windows 95 Paint: the capitals of Arial at 72 points, with
  // lines of 99 pixels, are 63 pixels high, those of Arial at 88 pixels.
  test.each([
    [14, 12],
    [19, 17],
    [35, 31],
    [67, 60],
    [99, 88],
  ])('fits Arial into lines of %i pixels at %i pixels', (pitch, pixels) => {
    const { ascent, descent } = ARIAL_HEIGHT;
    expect(getFontPixels(pitch, ascent, descent)).toBe(pixels);
  });

  describe('with very large sizes', () => {
    /**
     * Counts the steps of the search through Math.round, which it calls
     * twice per step, and fails at once instead of hanging if the search
     * goes on and on.
     */
    let calls = 0;
    beforeEach(() => {
      calls = 0;
      const round = Math.round.bind(Math);
      jest.spyOn(Math, 'round').mockImplementation((value) => {
        calls++;
        if (calls > 1000) {
          throw new Error('The search for the pixels does not end.');
        }
        return round(value);
      });
    });

    afterEach(() => jest.restoreAllMocks());

    // A size typed as a very large number must not keep the search from
    // ending: beyond the whole numbers counted exactly, a step down changes
    // nothing, and the search ends with the size it began with.
    test.each([Number.MAX_SAFE_INTEGER, 1e23])(
      'ends the search for a size of %d points',
      (points) => {
        const { ascent, descent } = ARIAL_HEIGHT;
        const pitch = getLinePitch(points);
        const first = Math.floor(pitch / (ascent + descent)) + 1;
        expect(getFontPixels(pitch, ascent, descent)).toBe(first);
      },
    );

    // Up to the last whole number counted exactly, the search goes on: a
    // font as high as its size fits lines of 2^53 - 1 pixels at that size,
    // and Arial fits lines of 2 * 10^15 pixels at the largest size that fits.
    test('steps down to the last whole number counted exactly', () => {
      expect(getFontPixels(Number.MAX_SAFE_INTEGER, 1, 0)).toBe(
        Number.MAX_SAFE_INTEGER,
      );
    });

    test('steps down for lines of 2 * 10^15 pixels', () => {
      const { ascent, descent } = ARIAL_HEIGHT;
      const pixels = getFontPixels(2e15, ascent, descent);
      const height = (size: number): number =>
        Math.round(ascent * size) + Math.round(descent * size);
      expect(height(pixels)).toBeLessThanOrEqual(2e15);
      expect(height(pixels + 1)).toBeGreaterThan(2e15);
    });
  });

  test('gives a font of at least one pixel', () => {
    expect(getFontPixels(1, 2, 1)).toBe(1);
  });

  // Fonts that are low for their size, but tell a height.
  test.each([
    [0.5, 0.25, 25],
    [0.3, 0.1, 48],
  ])(
    'fits a font that tells %d and %d as its height at %i pixels',
    (ascent, descent, pixels) => {
      expect(getFontPixels(19, ascent, descent)).toBe(pixels);
    },
  );

  // A font that tells no height must not keep the search from ending.
  test.each([
    [0, 0],
    [0.5, -0.5],
    [Number.NaN, 0.2],
    [1e-10, 0],
    [0.005, 0.004],
  ])(
    'takes a font as high as its lines if it tells %d and %d as its height',
    (ascent, descent) => {
      expect(getFontPixels(19, ascent, descent)).toBe(19);
    },
  );
});

describe('getTextFont', () => {
  test.each([
    [{ bold: false, italic: false }, '17px "Arial"'],
    [{ bold: true, italic: false }, 'bold 17px "Arial"'],
    [{ bold: true, italic: true }, 'italic bold 17px "Arial"'],
  ])('describes the style %o', (style, font) => {
    expect(getTextFont(createContext(), { ...arial, ...style }).font).toBe(
      font,
    );
  });

  test('gives the size, the pitch and the baseline of the lines', () => {
    expect(getTextFont(createContext(), arial)).toEqual({
      font: '17px "Arial"',
      pixels: 17,
      pitch: 19,
      baseline: 15,
    });
  });

  // Measured in Windows 95 Paint: the last row of the capitals is the row
  // before the baseline. Where the pitch is that of Windows 95, the
  // baseline is too, but for four sizes, where it is one row lower.
  test('lays the baseline where Windows 95 Paint had it for Arial', () => {
    const differences = measured
      .filter(({ font, size }) => font === 'Arial' && size > 1)
      .filter(({ size, pitch }) => getLinePitch(size) === pitch)
      .filter(({ size, bottom }) => {
        const { baseline } = getTextFont(createContext(), { ...arial, size });
        return baseline !== bottom + 1;
      })
      .map(({ size }) => size);
    expect(differences).toEqual([11, 18, 72, 100]);
  });

  test('estimates the height without measurements of the font', () => {
    const context = createContext({}, null);
    expect(getTextFont(context, arial)).toMatchObject({
      pixels: 17,
      pitch: 19,
    });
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
    const context = createContext({ e: 80 });
    expect(getSmallestTextBox(context, arial)).toEqual({
      width: 40,
      height: 19,
    });
  });
});
