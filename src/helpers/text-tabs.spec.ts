import {
  fillTabbedText,
  getTabbedMeasure,
  getTabbedRuns,
  getTabStep,
} from './text-tabs';

/**
 * Returns a measure in which the letters a to z are together as wide as
 * the first given sum and A to Z as the second, every other character as
 * wide as the given one, and a part as wide as its characters.
 */
function measureOf(
  lowerSum: number,
  upperSum: number,
  other = 7,
): (part: string) => number {
  const width = (character: string): number => {
    if (/[a-z]/.test(character)) {
      return lowerSum / 26;
    }
    return /[A-Z]/.test(character) ? upperSum / 26 : other;
  };
  return (part) =>
    Array.from(part).reduce((sum, character) => sum + width(character), 0);
}

describe('getTabStep', () => {
  // Measured in Windows 95 Paint: the sums of the widths of a..z and A..Z,
  // and the distance of the stops.
  test.each([
    ['Arial 12', 204, 284, 72],
    ['Arial 24', 381, 526, 136],
    ['Times New Roman 12', 175, 270, 72],
    ['Times New Roman 20', 305, 444, 112],
    ['Courier New 10', 208, 208, 64],
    ['Courier New 16', 338, 338, 104],
  ])(
    'puts the stops of %s eight rounded average letters apart',
    (_font, lowerSum, upperSum, step) => {
      expect(getTabStep(measureOf(lowerSum, upperSum))).toBe(step);
    },
  );

  test('measures every letter on its own', () => {
    const measure = jest.fn(measureOf(208, 208));
    getTabStep(measure);
    expect(measure.mock.calls.map(([letter]) => letter).join('')).toBe(
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
    );
  });
});

describe('getTabbedRuns', () => {
  // Courier New 10: every letter 8 pixels wide, the stops 64 apart.
  const measure = measureOf(208, 208);

  // The "H" after the tab, from the start of the line, in Courier New 10:
  // the first four lines measured in Windows 95 Paint, the last two derived
  // from the rule (a text ending one letter after or before the stop).
  test.each([
    ['\tH', 64],
    ['a\tH', 64],
    ['abcdefgh\tH', 128],
    ['\t\tH', 128],
    ['abcdefghi\tH', 128],
    ['abcdefg\tH', 64],
  ])('puts the "H" of %j at %i', (line, left) => {
    const { runs } = getTabbedRuns(line, measure, 64);
    expect(runs.at(-1)).toEqual({ text: 'H', left });
  });

  test('gives the parts between the tabs and the width of the line', () => {
    expect(getTabbedRuns('ab\tc\t', measure, 64)).toEqual({
      runs: [
        { text: 'ab', left: 0 },
        { text: 'c', left: 64 },
      ],
      width: 128,
    });
  });

  test('measures a line without tabs as a whole', () => {
    expect(getTabbedRuns('a b', measure, 64)).toEqual({
      runs: [{ text: 'a b', left: 0 }],
      width: 23,
    });
  });

  test('gives a tab no room without stops', () => {
    expect(getTabbedRuns('a\tb', measure, 0)).toEqual({
      runs: [
        { text: 'a', left: 0 },
        { text: 'b', left: 8 },
      ],
      width: 16,
    });
  });
});

describe('getTabbedMeasure', () => {
  test('measures a part of a line with its tabs', () => {
    const measure = getTabbedMeasure(measureOf(204, 284));
    expect(measure('\t')).toBe(72);
    expect(measure('a\t\t')).toBe(144);
    expect(measure('')).toBe(0);
  });
});

describe('fillTabbedText', () => {
  test('draws the parts between the tabs at their stops', () => {
    const measure = measureOf(208, 208);
    const context = {
      measureText: (text: string) => ({ width: measure(text) }),
      fillText: jest.fn(),
    } as unknown as CanvasRenderingContext2D;
    expect(fillTabbedText(context, 'ab\tc', 1, 15)).toBe(72);
    expect(context.fillText).toHaveBeenNthCalledWith(1, 'ab', 1, 15);
    expect(context.fillText).toHaveBeenNthCalledWith(2, 'c', 65, 15);
    expect(context.fillText).toHaveBeenCalledTimes(2);
  });
});
