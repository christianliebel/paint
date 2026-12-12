import {
  type Caret,
  type CaretMove,
  getCaretAtPoint,
  getCaretLine,
  getSelectionRuns,
  getWordAtPoint,
  moveCaret,
} from './text-caret';
import { breakTextLines } from './text-lines';

/**
 * How wide the letters of the measured text are with Arial 12 in Windows 95
 * Paint, read from the places of the caret between them.
 */
const WIDTHS: Record<string, number> = {
  o: 9,
  n: 9,
  e: 9,
  t: 4,
  w: 11,
  h: 9,
  r: 6,
  s: 8,
  v: 7,
  f: 5,
  i: 4,
  u: 9,
  ' ': 5,
};

function measure(part: string): number {
  return Array.from(part).reduce((sum, c) => sum + (WIDTHS[c] ?? 9), 0);
}

/**
 * The text of the measurements: box (100, 150) 300 x 80, line pitch 19.
 * Columns below are counted from the box's first column, so the measured
 * screen column 246 is 146 here.
 */
const TEXT = 'one two three seven\nfour five';
const LINES = breakTextLines(TEXT, 298, measure);
const PITCH = 19;

/**
 * Returns the line and the column of the caret at the given place.
 */
function where(caret: Caret): [number, number] {
  const line = getCaretLine(LINES, caret);
  const { start, text } = LINES[line];
  return [line, 1 + measure(text.slice(0, caret.index - start))];
}

/**
 * Returns the caret at the given line and column of the measured text.
 */
function at(line: number, column: number): Caret {
  return getCaretAtPoint(LINES, column, line * PITCH + 5, PITCH, measure);
}

describe('moveCaret', () => {
  // Measured in Windows 95 Paint, as line:column.
  test.each([
    '1:60 left 1:51',
    '1:51 right 1:60',
    '1:60 lineStart 1:1',
    '0:1 lineEnd 0:146',
    '1:60 up 0:57',
    '1:35 up 0:33',
    '0:146 down 1:60',
    '0:57 up 0:57',
    '1:35 down 1:35',
    '1:60 textStart 0:1',
    '0:1 textEnd 1:60',
    '0:1 wordRight 0:33',
    '0:33 wordRight 0:62',
    '0:62 wordRight 0:104',
    '0:104 wordRight 0:146',
    '0:146 wordRight 1:1',
    '1:60 wordLeft 1:35',
    '1:35 wordLeft 1:1',
    '1:1 wordLeft 0:146',
    '0:1 wordLeft 0:1',
  ])('moves the caret %s', (row) => {
    const [from, move, to] = row.split(' ');
    const [line, column] = from.split(':').map(Number);
    const caret = moveCaret(
      TEXT,
      LINES,
      at(line, column),
      move as CaretMove,
      measure,
    );
    expect(where(caret).join(':')).toBe(to);
  });

  test('moves over a character of two surrogates at once', () => {
    const text = 'a\u{1F600}b';
    const lines = breakTextLines(text, 100, measure);
    expect(moveCaret(text, lines, { index: 1 }, 'right', measure)).toEqual({
      index: 3,
    });
    expect(moveCaret(text, lines, { index: 3 }, 'left', measure)).toEqual({
      index: 1,
    });
  });

  // Measured in Windows 95 Paint: End on a line that
  // is broken because the next word no longer fits put the caret at its end,
  // Home went back to its beginning, and Right from its last character went
  // to the beginning of the next line.
  test('keeps the caret at the end of a broken line until it moves on', () => {
    const lines = breakTextLines('aaa bbb', 40, measure);
    const end = moveCaret('aaa bbb', lines, { index: 0 }, 'lineEnd', measure);
    expect(end).toEqual({ index: 4, atLineEnd: true });
    expect(getCaretLine(lines, end)).toBe(0);
    expect(getCaretLine(lines, { index: 4 })).toBe(1);
    expect(moveCaret('aaa bbb', lines, end, 'lineStart', measure)).toEqual({
      index: 0,
    });
    const right = moveCaret('aaa bbb', lines, { index: 3 }, 'right', measure);
    expect(getCaretLine(lines, right)).toBe(1);
    const click = getCaretAtPoint(lines, 39, 2, PITCH, measure);
    expect(getCaretLine(lines, click)).toBe(0);
  });
});

describe('getCaretAtPoint', () => {
  // Measured in Windows 95 Paint: in the "o" of "two" (columns 48 to 56)
  // clicks at 50 to 52 gave 48, at 53 to 55 gave 57; right of line 1 its
  // end; below the last line the place in the last line (x 120 -> 124).
  test.each([
    [50, 5, [0, 48]],
    [52, 5, [0, 48]],
    [53, 5, [0, 57]],
    [55, 5, [0, 57]],
    [180, 5, [0, 146]],
    [20, 65, [1, 24]],
    [20, 25, [1, 24]],
  ])('puts the caret for a click at (%i, %i) at %j', (x, y, place) => {
    expect(where(getCaretAtPoint(LINES, x, y, PITCH, measure))).toEqual(place);
  });
});

describe('getWordAtPoint', () => {
  // Measured in Windows 95 Paint.
  test.each([
    [70, 5, 'three '],
    [5, 5, 'one '],
    [58, 5, 'two '],
    [45, 24, 'five'],
  ])('selects for a double click at (%i, %i) %j', (x, y, word) => {
    const { start, end } = getWordAtPoint(TEXT, LINES, x, y, PITCH, measure);
    expect(TEXT.slice(start, end)).toBe(word);
  });
});

describe('getSelectionRuns', () => {
  // Measured in Windows 95 Paint: Shift+Right three times from the start
  // showed navy 101..127; from the caret at 110 on line 1 to 160 on line 2
  // navy 110..245 on line 1 and 101..159 on line 2.
  test('selects the characters from column to column', () => {
    expect(getSelectionRuns(LINES, 0, 3, measure)).toEqual([
      { line: 0, left: 1, right: 28 },
    ]);
  });

  test('runs to the end of the text of a line, not to the box', () => {
    expect(getSelectionRuns(LINES, 1, TEXT.length, measure)).toEqual([
      { line: 0, left: 10, right: 146 },
      { line: 1, left: 1, right: 60 },
    ]);
  });

  test('shows nothing for a line break alone', () => {
    expect(getSelectionRuns(LINES, 19, 20, measure)).toEqual([]);
  });
});

describe('the caret at the edges of what was measured', () => {
  // Measured in Windows 95 Paint: the space after "two"
  // covers columns 57 to 61, the "t" of "three" begins at 62. Up from a
  // caret in column 61 goes before the space, from column 62 before the "t".
  test.each([
    ['oooooor', 57],
    ['oooooov', 62],
  ])('goes up from the end of %j to column %i', (second, column) => {
    const text = `one two three\n${second}`;
    const lines = breakTextLines(text, 298, measure);
    const caret = moveCaret(text, lines, { index: text.length }, 'up', measure);
    const { start, text: first } = lines[0];
    expect(1 + measure(first.slice(0, caret.index - start))).toBe(column);
  });

  test('ends a line with a line break without standing at its end', () => {
    expect(moveCaret(TEXT, LINES, { index: 0 }, 'lineEnd', measure)).toEqual({
      index: 19,
      atLineEnd: false,
    });
  });

  // Not keys or clicks can make these carets; the line they show in stays.
  test.each([
    [{ index: 3, atLineEnd: true }, 1],
    [{ index: 0, atLineEnd: true }, 0],
  ])('keeps %j after a line break in its own line %i', (caret, line) => {
    expect(getCaretLine(breakTextLines('ab\ncd', 100, measure), caret)).toBe(
      line,
    );
  });

  test('stays at the beginning and the end of the text', () => {
    expect(moveCaret(TEXT, LINES, { index: 0 }, 'left', measure)).toEqual({
      index: 0,
    });
    expect(
      moveCaret(TEXT, LINES, { index: TEXT.length }, 'right', measure),
    ).toEqual({ index: TEXT.length });
  });

  // Not measured: a drag that leaves the box above it still selects in the
  // first line.
  test('takes the first line for a place above the box', () => {
    expect(where(getCaretAtPoint(LINES, 20, -5, PITCH, measure))).toEqual([
      0, 19,
    ]);
  });

  // Not measured: a click exactly between two places goes to the first.
  test('puts the caret before a character for a click in its middle', () => {
    // The "t" of "two" lies between the places 33 and 37.
    expect(where(getCaretAtPoint(LINES, 35, 5, PITCH, measure))).toEqual([
      0, 33,
    ]);
  });

  // Not measured: how widths that are not whole are rounded.
  test('rounds the width of the characters before the caret', () => {
    const half = (part: string): number => part.length * 4.6;
    expect(
      getSelectionRuns(breakTextLines('qq', 100, half), 0, 1, half),
    ).toEqual([{ line: 0, left: 1, right: 6 }]);
  });

  // Not measured: a tab separates words like a space.
  test('stops at a word after a tab', () => {
    const text = 'a\tb';
    const lines = breakTextLines(text, 100, measure);
    expect(moveCaret(text, lines, { index: 0 }, 'wordRight', measure)).toEqual({
      index: 2,
    });
  });

  test('never puts the caret between the halves of a character', () => {
    const text = 'a\u{1F600}\u{1F600}\u{1F600}b';
    const lines = breakTextLines(text, 200, measure);
    for (let x = 0; x < 50; x++) {
      const { index } = getCaretAtPoint(lines, x, 5, PITCH, measure);
      expect([0, 1, 3, 5, 7, 8]).toContain(index);
    }
    const two = `${text}\n${text}`;
    const twoLines = breakTextLines(two, 200, measure);
    for (const index of [1, 3, 5, 7]) {
      const { index: up } = moveCaret(
        two,
        twoLines,
        { index: index + text.length + 1 },
        'up',
        measure,
      );
      expect([0, 1, 3, 5, 7, 8]).toContain(up);
    }
  });
});

describe('getWordAtPoint at the edges of what was measured', () => {
  // Measured in Windows 95 Paint: the "t" of "three" begins at column 62,
  // and a double click there selects "three ".
  test('takes the word that begins at the column of the click', () => {
    const { start, end } = getWordAtPoint(TEXT, LINES, 62, 5, PITCH, measure);
    expect(TEXT.slice(start, end)).toBe('three ');
  });

  // As "five" at the end of the text: a word at the end of a line keeps
  // to its line.
  test('selects the last word of a line without the next line', () => {
    const { start, end } = getWordAtPoint(TEXT, LINES, 120, 5, PITCH, measure);
    expect(TEXT.slice(start, end)).toBe('seven');
  });
});

describe('the caret and words beyond the measured cases', () => {
  // Not keys or clicks can make this caret: one that stands inside a line
  // shows in that line.
  test('shows a caret inside a line in that line', () => {
    const lines = breakTextLines('aaa bbb', 40, measure);
    expect(getCaretLine(lines, { index: 5, atLineEnd: true })).toBe(1);
  });

  // Not measured: a double click on a space at the beginning of a line
  // selects the spaces there, not the word at the end of the line before.
  test('keeps a double click on a space to its line', () => {
    const text = 'aaa bbb ccc     x';
    const lines = breakTextLines(text, 113, measure);
    expect(lines.map((line) => line.text)).toEqual(['aaa bbb ccc    ', ' x']);
    const { start, end } = getWordAtPoint(text, lines, 2, 24, PITCH, measure);
    expect(text.slice(start, end)).toBe(' ');
  });
});

describe('characters of two surrogates in a line after the first', () => {
  // Every code unit five pixels wide: a character of two surrogates is ten.
  const units = (part: string): number => part.length * 5;

  test('puts the caret for a click on the second line only between characters', () => {
    const text = 'ab\na\u{1F600}\u{1F600}b';
    const lines = breakTextLines(text, 200, units);
    for (let x = 0; x < 40; x++) {
      const { index } = getCaretAtPoint(lines, x, 24, PITCH, units);
      expect([3, 4, 6, 8, 9]).toContain(index);
    }
  });

  test('goes up into the cell of a character of two surrogates', () => {
    const text = '\u{1F600}b\nab';
    const lines = breakTextLines(text, 200, units);
    // Column 6 lies after the "a" of line 2 and in the cell 1..10 of the
    // character on line 1.
    expect(moveCaret(text, lines, { index: 5 }, 'up', units)).toEqual({
      index: 0,
    });
  });
});
