import {
  breakTextLines,
  getCaretOffset,
  getCaretPlace,
  getTextAfterInput,
  type TextLine,
} from './text-lines';
import { getTabbedRuns } from './text-tabs';

/**
 * Measures a part of a line: every letter is five pixels wide, a space two
 * and an "l" two (the "l" as in Abadi MT Condensed Light at 8 points).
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

  // The same text fills the line of a box of 63 pixels to the last pixel.
  test('keeps words that fill a line exactly on that line', () => {
    expect(linesOf('aaa bbb ccc dd', 63)).toEqual(['aaa bbb ccc dd']);
    expect(linesOf('aaa bbb ccc dd', 62)).toEqual(['aaa bbb ccc ', 'dd']);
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

  // Measured in Windows 95 Paint in a box whose lines may be 20 pixels wide,
  // with an "l" of two pixels: the first space after a word stays at the
  // end of its line although it no longer fits, and the next word begins
  // the next line. A second space begins the next line.
  test.each([
    [22, 'llllllllll ', ['llllllllll ']],
    [22, 'llllllllll ll', ['llllllllll ', 'll']],
    [21, 'lllllllll ll', ['lllllllll ', 'll']],
    [22, 'llllllllll  ll', ['llllllllll ', ' ll']],
    [21, 'lllllllll  ll', ['lllllllll ', ' ll']],
  ])(
    'keeps the first space after a word on its line (box %i wide, %j)',
    (width, text, lines) => {
      expect(linesOf(text, width)).toEqual(lines);
    },
  );

  // A word that fills its line and the space after it take one line, and
  // the next word the next one: none holds the space alone.
  test('gives no line to the space after a word that fills its line', () => {
    expect(linesOf('aaaa bbbb', 22)).toEqual(['aaaa ', 'bbbb']);
  });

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

  // A box that is cut at the edge of what the window shows may be one pixel
  // wide, with lines that are less than nothing wide.
  test.each([1, 2, 0, -5])(
    'ends in a box %i pixels wide as well, a character to a line',
    (width) => {
      expect(linesOf('ab c', width)).toEqual(['a', 'b ', 'c']);
      expect(linesOf('', width)).toEqual(['']);
    },
  );

  test('keeps a pair of surrogates that is wider than a line together', () => {
    const wide = (part: string): number => Array.from(part).length * 30;
    expect(
      breakTextLines('\u{1f600}a\u{1f600}', 20, wide).map(({ text }) => text),
    ).toEqual(['\u{1f600}', 'a', '\u{1f600}']);
  });

  test('keeps a pair of surrogates together', () => {
    expect(linesOf('\u{1f600}\u{1f600}', 8)).toEqual([
      '\u{1f600}',
      '\u{1f600}',
    ]);
  });

  // Characters with a high code that are no pair of surrogates: a letter
  // of full width, the last code of the basic plane, half a pair.
  test.each(['\uff21', '\uffff', '\udc00', '\ud83d'])(
    'takes the single character %j as one place of the text',
    (character) => {
      expect(linesOf(character.repeat(3), 8)).toEqual([
        character,
        character,
        character,
      ]);
    },
  );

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

  describe('with tabs', () => {
    // Arial 12 as Windows 95 Paint draws it, roughly: letters seven pixels
    // wide, a space four, and the tab stops 72 pixels apart.
    const plain = (part: string): number =>
      Array.from(part).reduce(
        (width, character) => width + (character === ' ' ? 4 : 7),
        0,
      );
    const tabbed = (part: string): number =>
      getTabbedRuns(part, plain, 72).width;
    const tabbedLinesOf = (text: string, boxWidth: number): string[] =>
      breakTextLines(text, boxWidth - 2, tabbed).map(({ text }) => text);

    // Measured in Windows 95 Paint with Arial 12 in a box of 120 pixels.
    test('begins a line with a tab that no longer fits after a tab', () => {
      expect(tabbedLinesOf('aaa bbb\t\t\tc', 120)).toEqual([
        'aaa bbb\t',
        '\t',
        '\tc',
      ]);
    });

    test('keeps a tab that no longer fits with the word before it', () => {
      expect(tabbedLinesOf('aaaaaaaaaaa\tb', 80)).toEqual([
        'aaaaaaaaaaa\t',
        'b',
      ]);
    });

    test('breaks before a word after a tab', () => {
      expect(tabbedLinesOf('a\tbbbbbb', 100)).toEqual(['a\t', 'bbbbbb']);
    });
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

describe('getTextAfterInput', () => {
  test.each<[string, string | null, string | undefined]>([
    ['insertText', 'X', 'abXef'],
    ['insertFromPaste', 'one\ntwo', 'abone\ntwoef'],
    ['insertLineBreak', null, 'ab\nef'],
    ['insertParagraph', null, 'ab\nef'],
    // What is inserted is not told, or nothing is inserted.
    ['insertFromDrop', null, undefined],
    ['insertCompositionText', 'X', undefined],
    ['deleteContentBackward', null, undefined],
    ['historyUndo', null, undefined],
    // Something else than an insertion, although it comes with a text.
    ['formatBold', 'X', undefined],
    // The field keeps the line breaks of other systems as line feeds.
    ['insertFromPaste', 'one\r\ntwo\rthree', 'abone\ntwo\nthreeef'],
  ])(
    'tells the text after an input of the type %s',
    (inputType, data, text) => {
      expect(getTextAfterInput('abcdef', 2, 4, { inputType, data })).toBe(text);
    },
  );
});

describe('getCaretOffset', () => {
  // Measured in Windows 95 Paint in a box of 22 pixels, with text of 18, 20
  // and 23 pixels before the caret, and of 3 pixels on the next line.
  test.each([
    [0, 22, 1],
    [3, 22, 4],
    [18, 22, 19],
    [20, 22, 19],
    [23, 22, 19],
    // Text that does not end at a whole pixel: the nearest column counts.
    [10.4, 22, 11],
    [10.6, 22, 12],
    // A box too narrow for the caret keeps it in its second column.
    [10, 2, 1],
  ])(
    'puts the caret after %d pixels of text in a box of %i at %i',
    (text, box, offset) => {
      expect(getCaretOffset(text, box)).toBe(offset);
    },
  );
});
