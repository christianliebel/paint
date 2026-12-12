import {
  addTextChange,
  getTextChange,
  type TextUndo,
  undoTextChange,
} from './text-undo';

/**
 * Plays changes of a text, each as the text after it and where the
 * selection began before it, and returns what Undo takes back then.
 */
function play(
  start: string,
  steps: [string, number][],
): { text: string; undo?: TextUndo } {
  let text = start;
  let undo: TextUndo | undefined;
  for (const [after, selectionStart] of steps) {
    undo = addTextChange(undo, getTextChange(text, after, selectionStart));
    text = after;
  }
  return { text, undo };
}

/**
 * Applies Undo the given number of times and returns the texts, with what
 * is selected in brackets.
 */
function undoTimes(text: string, undo: TextUndo, times: number): string[] {
  const results: string[] = [];
  let current = { text, undo };
  for (let i = 0; i < times; i++) {
    const next = undoTextChange(current.text, current.undo);
    const { selectionStart: from, selectionEnd: to } = next;
    results.push(
      `${next.text.slice(0, from)}[${next.text.slice(from, to)}]${next.text.slice(to)}`,
    );
    current = next;
  }
  return results;
}

describe('getTextChange', () => {
  test.each([
    ['abc', 'abcd', 3, { start: 3, removed: '', inserted: 'd' }],
    ['aaa', 'aa', 3, { start: 2, removed: 'a', inserted: '' }],
    ['aaa', 'aa', 0, { start: 0, removed: 'a', inserted: '' }],
    ['abc def', 'abc x', 4, { start: 4, removed: 'def', inserted: 'x' }],
    ['ll', 'lll', 1, { start: 1, removed: '', inserted: 'l' }],
  ])('finds the change from %j to %j', (before, after, start, change) => {
    expect(getTextChange(before, after, start)).toEqual(change);
  });
});

describe('Undo in a box for a text', () => {
  // Measured in Windows 95 Paint, `more2/e-10-undo` and `s30-undo`.
  test('takes back the last character typed, and brings it back selected', () => {
    const { text, undo } = play('', [
      ['h', 0],
      ['he', 1],
      ['hel', 2],
      ['hell', 3],
      ['hello', 4],
    ]);
    expect(undoTimes(text, undo!, 4)).toEqual([
      'hell[]',
      'hell[o]',
      'hell[]',
      'hell[o]',
    ]);
  });

  test('takes back two Backspaces at once', () => {
    const { text, undo } = play('abc', [
      ['ab', 3],
      ['a', 2],
    ]);
    expect(undoTimes(text, undo!, 2)).toEqual(['a[bc]', 'a[]']);
  });

  test('takes back a Del and a Backspace before it at once', () => {
    const { text, undo } = play('one two\nthree', [
      ['one twothree', 7],
      ['one twthree', 7],
    ]);
    expect(undoTimes(text, undo!, 1)).toEqual(['one tw[o\n]three']);
  });

  // Measured in Windows 95 Paint, `part-e/f2-undo`: "abcdef", the caret
  // after "c" (at the start for three Del), and the keys given here.
  test.each([
    [
      'Del Del Del',
      '[abc]def',
      [
        ['bcdef', 0],
        ['cdef', 0],
        ['def', 0],
      ],
    ],
    [
      'Backspace Del',
      'ab[cd]ef',
      [
        ['abdef', 3],
        ['abef', 2],
      ],
    ],
    [
      'Del Backspace',
      'ab[cd]ef',
      [
        ['abcef', 3],
        ['abef', 3],
      ],
    ],
    [
      'Backspace Backspace Del',
      'a[bcd]ef',
      [
        ['abdef', 3],
        ['adef', 2],
        ['aef', 1],
      ],
    ],
    [
      'Del Del Backspace',
      'ab[cde]f',
      [
        ['abcef', 3],
        ['abcf', 3],
        ['abf', 3],
      ],
    ],
  ] as [string, string, [string, number][]][])(
    'takes back %s at once',
    (_keys, result, steps) => {
      const { text, undo } = play('abcdef', steps);
      expect(undoTimes(text, undo!, 1)).toEqual([result]);
    },
  );

  // Measured in Windows 95 Paint, `part-e/g4-undo-ctrldel`: "abcdef" Enter
  // "xyz", the caret after "ab"; one Ctrl+Z brought all of it back,
  // selected. (Del at the end of a line leaves a character there in
  // Windows 95 Paint; here it joins the lines.)
  test.each([
    ['Del Ctrl+Del', 'ab[cdef]\nxyz', 'abdef\nxyz 2|ab\nxyz 2'],
    ['Ctrl+Del Del', 'ab[cdef\n]xyz', 'ab\nxyz 2|abxyz 2'],
    ['Backspace Ctrl+Del', 'a[bcdef]\nxyz', 'acdef\nxyz 2|a\nxyz 1'],
  ])('takes back %s at once', (_keys, result, steps) => {
    const { text, undo } = play(
      'abcdef\nxyz',
      steps.split('|').map((step) => {
        const [after, start] = step.split(' ');
        return [after, Number(start)];
      }),
    );
    expect(undoTimes(text, undo!, 1)).toEqual([result]);
  });

  // Not measured: a deletion after a key that replaced a selection is a
  // change of its own.
  test('does not join a deletion with a typed key before it', () => {
    const { text, undo } = play('abcd', [
      ['aXd', 1],
      ['Xd', 1],
    ]);
    expect(undoTimes(text, undo!, 1)).toEqual(['[a]Xd']);
  });

  // Not measured: a key typed after deletions is a change of its own.
  test('does not join a typed key with the deletions before it', () => {
    const { text, undo } = play('abc', [
      ['ab', 3],
      ['abX', 2],
    ]);
    expect(undoTimes(text, undo!, 1)).toEqual(['ab[]']);
  });

  test('takes back a paste, and brings it back selected', () => {
    const { text, undo } = play('abc def', [['abc defdef', 7]]);
    expect(undoTimes(text, undo!, 3)).toEqual([
      'abc def[]',
      'abc def[def]',
      'abc def[]',
    ]);
  });

  test('brings a deleted selection back selected', () => {
    const { text, undo } = play('abc def ghi', [['abc ', 4]]);
    expect(undoTimes(text, undo!, 2)).toEqual(['abc [def ghi]', 'abc []']);
  });

  test('does not join a deletion after Undo with the one before', () => {
    const { text, undo } = play('abc', [['ab', 2]]);
    const undone = undoTextChange(text, undo!);
    const redone = undoTextChange(undone.text, undone.undo);
    const next = addTextChange(redone.undo, getTextChange('ab', 'a', 1));
    expect(next).toEqual({
      start: 1,
      removed: 'b',
      inserted: '',
      canJoin: true,
    });
  });
});
