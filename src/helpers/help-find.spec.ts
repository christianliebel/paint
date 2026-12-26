import { HELP_CONTENT } from '../data/help-topics';
import { TEST_HELP } from '../testing/help-content';
import {
  findTopics,
  getFindWordList,
  getFindWords,
  getFoundText,
  getMatchingWords,
  pressFindWord,
  splitWords,
} from './help-find';

const words = getFindWords(TEST_HELP);

describe('the Find tab', () => {
  it('has no words and finds nothing without content', () => {
    const none = getFindWords(HELP_CONTENT);
    expect(getFindWordList(none, '')).toEqual({ words: [], continued: false });
    expect(findTopics(HELP_CONTENT, none, '', [])).toEqual([]);
    expect(getFoundText(0)).toBe('0 Topics Found');
  });

  it('splits texts into words', () => {
    expect(splitWords("Don't drag, press 2 keys.")).toEqual([
      "Don't",
      'drag',
      'press',
      '2',
      'keys',
    ]);
  });

  it('gathers the words of titles, texts and pop-ups with their topics', () => {
    expect([...(words.get('Topic') ?? [])]).toEqual([
      't11',
      't12',
      't21',
      't221',
    ]);
    expect([...(words.get('Explained') ?? [])]).toEqual(['t11']);
    expect([...(words.get('Undoes') ?? [])]).toEqual(['t13']);
  });

  // Measured: "color" listed color, Color, colored, colors, Colors.
  it('lists the words that begin with the typed word, case variants apart', () => {
    const colors = getFindWords({
      books: [],
      topics: [
        {
          id: 'x',
          title: 'Colors',
          keywords: [],
          body: [
            { kind: 'paragraph', text: 'color Color colored colors cold' },
          ],
        },
      ],
    });
    expect(getMatchingWords(colors, 'color')).toEqual([
      'color',
      'Color',
      'colored',
      'colors',
      'Colors',
    ]);
  });

  // Measured: a second word lists its words with "..." before them.
  it('lists the words of the last typed word', () => {
    expect(getFindWordList(words, 'topic dr')).toEqual({
      words: ['Drag'],
      continued: true,
    });
    expect(getFindWordList(words, '  ').continued).toBe(false);
  });

  // Measured: nothing typed finds every topic; more words narrow it.
  it('finds the topics that hold every typed word', () => {
    const all = getMatchingWords(words, '');
    expect(findTopics(TEST_HELP, words, '', all)).toHaveLength(6);
    // Measured: with nothing typed, some selected words find the topics
    // that hold any of them.
    expect(findTopics(TEST_HELP, words, '', ['Undoes', 'Explained'])).toEqual([
      't11',
      't13',
    ]);
    expect(
      findTopics(TEST_HELP, words, 'top', getMatchingWords(words, 'top')),
    ).toEqual(['t11', 't12', 't13', 't21', 't221', 'loose']);
    expect(
      findTopics(TEST_HELP, words, 'topic th', getMatchingWords(words, 'th')),
    ).toEqual(['t11', 'loose']);
    expect(findTopics(TEST_HELP, words, 'topic th', [])).toEqual([]);
    expect(findTopics(TEST_HELP, words, 'zzz', [])).toEqual([]);
    expect(
      findTopics(TEST_HELP, words, 'pointer', getMatchingWords(words, 'po')),
    ).toEqual(['t11']);
  });

  // Measured: a press selects only its word, with Ctrl it adds or takes
  // away; with Shift the rows from the focused one to it take the focused
  // row's state, selected or not, and the rows outside keep theirs.
  it.each`
    press       | row  | focused | expected
    ${'only'}   | ${2} | ${0}    | ${'c'}
    ${'toggle'} | ${2} | ${0}    | ${'a c e'}
    ${'toggle'} | ${4} | ${0}    | ${'a'}
    ${'range'}  | ${3} | ${0}    | ${'a b c d e'}
    ${'range'}  | ${1} | ${4}    | ${'a b c d e'}
    ${'range'}  | ${3} | ${1}    | ${'a e'}
    ${'range'}  | ${4} | ${2}    | ${'a'}
    ${'range'}  | ${0} | ${2}    | ${'e'}
    ${'range'}  | ${2} | ${-1}   | ${'a b c e'}
  `(
    'chooses words by a press ($press on $row from $focused)',
    ({ press, row, focused, expected }) => {
      expect(
        pressFindWord(['a', 'b', 'c', 'd', 'e'], ['e', 'a'], {
          row,
          focused,
          press,
        }).join(' '),
      ).toBe(expected);
    },
  );

  // Measured: 47, 1 and 0.
  it('counts the topics found', () => {
    expect(getFoundText(47)).toBe('47 Topics Found');
    expect(getFoundText(1)).toBe('1 Topics Found');
  });
});
