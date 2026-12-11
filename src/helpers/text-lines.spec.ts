import { breakTextLines, getCaretPlace, type TextLine } from './text-lines';

/**
 * Measures a part of a line: every letter is five pixels wide, a space two
 * and an "l" two, as in Abadi MT Condensed Light at 8 points.
 */
function measure(part: string): number {
  return Array.from(part).reduce(
    (width, character) =>
      width + (character === ' ' || character === 'l' ? 2 : 5),
    0,
  );
}

/**
 * Returns the lines of a text in a box of the given width.
 */
function linesOf(text: string, boxWidth: number): string[] {
  return breakTextLines(text, boxWidth - 2, measure).map(({ text }) => text);
}

describe('breakTextLines', () => {
  // Measured in Windows 95 Paint with Abadi MT Condensed Light 8, whose "l"
  // is two pixels wide: 24 of them filled a line of a box of 51 pixels, the
  // 25th began the next one; 9 of them filled a box of 20 pixels.
  test.each([
    [51, 25, ['l'.repeat(24), 'l']],
    [51, 48, ['l'.repeat(24), 'l'.repeat(24)]],
    [20, 10, ['l'.repeat(9), 'l']],
  ])(
    'puts as many characters on a line of a box %i pixels wide as fit into its width less two (%i of them)',
    (width, count, lines) => {
      expect(linesOf('l'.repeat(count), width)).toEqual(lines);
    },
  );

  // Measured in Windows 95 Paint: in a box of 60 pixels "aaa bbb ccc dd"
  // filled a line, and the next "d" moved the word to the next line.
  test.each([
    ['aaa bbb ccc dd', ['aaa bbb ccc dd']],
    ['aaa bbb ccc ddd', ['aaa bbb ccc ', 'ddd']],
    [
      'aaa bbb ccc ddd eee fff ggg hhh',
      ['aaa bbb ccc ', 'ddd eee fff ', 'ggg hhh'],
    ],
  ])('breaks %j between words', (text, lines) => {
    expect(linesOf(text, 64)).toEqual(lines);
  });

  // Measured in Windows 95 Paint: four spaces after "aaa bbb ccc" stayed on
  // the line, the fifth began the next one, and an "x" followed it there.
  test.each([
    ['aaa bbb ccc    ', ['aaa bbb ccc    ']],
    ['aaa bbb ccc     x', ['aaa bbb ccc    ', ' x']],
    [
      'aaa' + ' '.repeat(30) + 'bbb',
      ['aaa' + ' '.repeat(21), ' '.repeat(9) + 'bbb'],
    ],
  ])(
    'keeps the spaces of %j that no longer fit for the next line',
    (text, lines) => {
      expect(linesOf(text, 60)).toEqual(lines);
    },
  );

  // Measured in Windows 95 Paint: a word longer than a line breaks between
  // characters, also after a word that moves to the next line.
  test.each([
    ['abcdefghijklmnopqrstuvwx', ['abcdefghijkl', 'mnopqrstuvw', 'x']],
    ['ab abcdefghijkmnopqrst', ['ab ', 'abcdefghijk', 'mnopqrst']],
  ])('breaks the long word of %j between characters', (text, lines) => {
    expect(linesOf(text, 60)).toEqual(lines);
  });

  test('keeps a character that does not fit on a line of its own', () => {
    expect(linesOf('ab', 4)).toEqual(['a', 'b']);
  });

  test('keeps a pair of surrogates together', () => {
    expect(linesOf('\u{1f600}\u{1f600}', 8)).toEqual([
      '\u{1f600}',
      '\u{1f600}',
    ]);
  });

  // Measured in Windows 95 Paint: "a", Enter, Enter, "b" showed "a", an
  // empty line and "b"; Enter at the end of the text began a line of its
  // own.
  test.each([
    ['a\n\nb', ['a', '', 'b']],
    ['a\nb\n', ['a', 'b', '']],
    ['', ['']],
  ])('begins a line after every line break in %j', (text, lines) => {
    expect(linesOf(text, 60)).toEqual(lines);
  });

  test('tells where each line begins in the text', () => {
    expect(breakTextLines('ab\nccc ddd', 28, measure)).toEqual<TextLine[]>([
      { start: 0, text: 'ab' },
      { start: 3, text: 'ccc ' },
      { start: 7, text: 'ddd' },
    ]);
  });
});

describe('getCaretPlace', () => {
  /**
   * "aaa bbb ccc " broken before "ddd", then a line break and "e".
   */
  const lines: TextLine[] = [
    { start: 0, text: 'aaa bbb ccc ' },
    { start: 12, text: 'ddd' },
    { start: 16, text: 'e' },
  ];

  test.each([
    [0, { line: 0, column: 0 }],
    [5, { line: 0, column: 5 }],
    // Where the line was broken, the next character goes to the next line.
    [12, { line: 1, column: 0 }],
    // Before the line break, the caret stays at the end of the line.
    [15, { line: 1, column: 3 }],
    [16, { line: 2, column: 0 }],
    [17, { line: 2, column: 1 }],
  ])('puts the caret at the place %i into %o', (index, place) => {
    expect(getCaretPlace(lines, index)).toEqual(place);
  });
});
