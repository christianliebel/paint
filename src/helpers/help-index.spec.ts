import { HELP_CONTENT } from '../data/help-topics';
import { TEST_HELP } from '../testing/help-content';
import {
  FIRST_INDEX_STATE,
  getIndexDisplay,
  getIndexRows,
  getIndexRowText,
  getIndexStateForKey,
  getIndexStateForText,
  type IndexRow,
  leaveIndexRows,
  selectIndexRow,
} from './help-index';

const rows = getIndexRows(TEST_HELP);

/**
 * Made-up rows, sorted, with entries that share their first letters as the
 * measured list did, and enough of them to scroll.
 */
const measured: IndexRow[] = [
  'acorn',
  'barley field',
  'candle',
  'cider',
  'comet tail',
  'comets',
  'cotton',
  ...Array.from({ length: 30 }, (_, index) => `zebra ${index + 10}`),
].map((entry) => ({ entry, topics: [entry] }));

describe('the Index tab', () => {
  it('has no rows without content', () => {
    expect(getIndexRows(HELP_CONTENT)).toEqual([]);
    expect(getIndexStateForText([], 'abc', FIRST_INDEX_STATE)).toEqual({
      text: 'abc',
      selected: -1,
      top: 0,
    });
    expect(
      getIndexStateForKey([], FIRST_INDEX_STATE, 'ArrowDown'),
    ).toBeUndefined();
    expect(getIndexDisplay([], { text: 'abc', selected: -1 })).toEqual({
      kind: 'not-found',
    });
  });

  it('lists the keywords sorted, second-level entries below their entry', () => {
    expect(
      rows.map((row) => `${getIndexRowText(row)}: ${row.topics.join(' ')}`),
    ).toEqual([
      'alpha: t11 t12 loose',
      'beta: loose',
      'beta, one: t11',
      'beta, two: t12',
      'delta: t21',
      'gamma: t13',
    ]);
  });

  // Measured: at the first opening the field is empty, nothing selected.
  it('starts empty, with nothing selected', () => {
    expect(FIRST_INDEX_STATE).toEqual({ text: '', selected: -1, top: 0 });
  });

  // Measured, with an entry selected: one, two and three letters selected
  // the first entry that begins with them, the same in capitals, each
  // scrolled to the list's second row; the empty field and a text sorted
  // before every entry the first entry at the top; a text that no entry
  // begins with the last entry sorted before it; a text sorted after every
  // entry the last entry, on the bottom row.
  it.each`
    text         | selected | top
    ${'c'}       | ${2}     | ${1}
    ${'co'}      | ${4}     | ${3}
    ${'com'}     | ${4}     | ${3}
    ${'COM'}     | ${4}     | ${3}
    ${''}        | ${0}     | ${0}
    ${'comz'}    | ${5}     | ${4}
    ${'a'}       | ${0}     | ${0}
    ${'zebra 3'} | ${27}    | ${20}
    ${'!'}       | ${0}     | ${0}
    ${'0'}       | ${0}     | ${0}
    ${'~'}       | ${36}    | ${20}
  `('selects $selected for "$text"', ({ text, selected, top }) => {
    const before = { selected: 30, top: 14 };
    expect(getIndexStateForText(measured, text, before)).toEqual({
      text,
      selected,
      top,
    });
  });

  // Measured: with nothing selected yet, an empty field or a text sorted
  // before every entry selects nothing and the list does not move; other
  // texts select as they do otherwise.
  it.each`
    text   | selected | top
    ${''}  | ${-1}    | ${5}
    ${'!'} | ${-1}    | ${5}
    ${'7'} | ${-1}    | ${5}
    ${'c'} | ${2}     | ${1}
    ${'~'} | ${36}    | ${20}
  `(
    'selects $selected for "$text" with nothing selected',
    ({ text, selected, top }) => {
      const before = { selected: -1, top: 5 };
      expect(getIndexStateForText(measured, text, before)).toEqual({
        text,
        selected,
        top,
      });
    },
  );

  // Measured: PgDn moves the selection by 16 rows, from the first row
  // when nothing is selected, and writes the entry, a second-level one as
  // "entry, subentry", into the field.
  it('moves the selection with the keys and writes it into the field', () => {
    let state = FIRST_INDEX_STATE;
    const keys = ['PageDown', 'PageUp', 'PageDown', 'ArrowDown', 'PageUp'];
    const seen = keys.map((key) => {
      state = getIndexStateForKey(measured, state, key) ?? state;
      return `${state.selected}/${state.top} ${state.text}`;
    });
    expect(seen).toEqual([
      '16/0 zebra 19',
      '0/0 acorn',
      '16/0 zebra 19',
      '17/1 zebra 20',
      '1/1 barley field',
    ]);
    expect(getIndexStateForKey(measured, state, 'Home')).toBeUndefined();
    expect(selectIndexRow(rows, FIRST_INDEX_STATE, 2).text).toBe('beta, one');
  });

  // Measured (2 of 2, in the field and in the list): Down with nothing
  // selected selects the first row.
  it('selects the first row with Down from nothing selected', () => {
    expect(
      getIndexStateForKey(measured, FIRST_INDEX_STATE, 'ArrowDown'),
    ).toEqual({ text: 'acorn', selected: 0, top: 0 });
    // Measured: Up and PgUp as well, in the field and in the list.
    for (const key of ['ArrowUp', 'PageUp']) {
      for (const inList of [false, true]) {
        expect(
          getIndexStateForKey(measured, FIRST_INDEX_STATE, key, inList),
        ).toEqual({ text: 'acorn', selected: 0, top: 0 });
      }
    }
  });

  // Measured (4 of 4): a letter in the list selects the first entry with
  // the list at its top; from the first entry it changes nothing, as Home
  // does there.
  it('goes to the first entry with a letter in the list', () => {
    const scrolled = { text: 'x', selected: 30, top: 20 };
    expect(getIndexStateForKey(measured, scrolled, 'z', true, true)).toEqual({
      text: 'acorn',
      selected: 0,
      top: 0,
    });
    const first = { text: 'acorn', selected: 0, top: 12 };
    expect(
      getIndexStateForKey(measured, first, 'b', true, true),
    ).toBeUndefined();
    expect(getIndexStateForKey(measured, first, 'Home', true)).toBeUndefined();
    expect(
      getIndexStateForKey(measured, scrolled, 'z', false, true),
    ).toBeUndefined();
  });

  // Measured: Home and End in the list select the first and the last
  // entry; in the field they belong to the caret.
  it('goes to the first or the last entry with Home and End in the list', () => {
    const last = measured.length - 1;
    expect(
      getIndexStateForKey(measured, FIRST_INDEX_STATE, 'End', true)?.selected,
    ).toBe(last);
    expect(
      getIndexStateForKey(measured, FIRST_INDEX_STATE, 'End', true)?.top,
    ).toBe(last - 16);
    const end = getIndexStateForKey(measured, FIRST_INDEX_STATE, 'End', true)!;
    expect(getIndexStateForKey(measured, end, 'Home', true)).toEqual({
      text: 'acorn',
      selected: 0,
      top: 0,
    });
    expect(getIndexStateForKey(measured, end, 'End')).toBeUndefined();
  });

  // Measured: a keyword of one topic shows it, one of two opens Topics
  // Found, a text that is no entry brings the message, an empty field does
  // nothing, a text that begins the selected entry acts on that entry.
  it('displays one topic, offers several, or says the word is not there', () => {
    expect(getIndexDisplay(rows, { text: 'delta', selected: -1 })).toEqual({
      kind: 'topic',
      topic: 't21',
    });
    expect(getIndexDisplay(rows, { text: ' ALPHA ', selected: -1 })).toEqual({
      kind: 'choose',
      topics: ['t11', 't12', 'loose'],
    });
    expect(getIndexDisplay(rows, { text: 'beta, two', selected: -1 })).toEqual({
      kind: 'topic',
      topic: 't12',
    });
    expect(getIndexDisplay(rows, { text: 'alphabet', selected: -1 })).toEqual({
      kind: 'not-found',
    });
    expect(getIndexDisplay(rows, { text: '', selected: -1 })).toEqual({
      kind: 'none',
    });
    const delta = getIndexStateForText(rows, 'del', FIRST_INDEX_STATE);
    expect(getIndexDisplay(rows, delta)).toEqual({
      kind: 'topic',
      topic: 't21',
    });
    expect(getIndexDisplay(rows, { ...delta, text: 'dex' })).toEqual({
      kind: 'not-found',
    });
    expect(
      getIndexDisplay([{ entry: 'heading', topics: [] }], {
        text: 'heading',
        selected: -1,
      }),
    ).toEqual({ kind: 'none' });
  });

  // Measured: an entry with second-level entries only offers the topics of
  // all of them.
  it('offers the topics of all second-level entries of a heading', () => {
    const heading: IndexRow[] = [
      { entry: 'heading', topics: [] },
      { entry: 'heading', subentry: 'one', topics: ['t1', 't2'] },
      { entry: 'heading', subentry: 'two', topics: ['t2', 't3'] },
      { entry: 'next', topics: ['t4'] },
    ];
    expect(getIndexDisplay(heading, { text: 'heading', selected: 0 })).toEqual({
      kind: 'choose',
      topics: ['t1', 't2', 't3'],
    });
    const two: IndexRow[] = [
      { entry: 'first', topics: [] },
      { entry: 'first', subentry: 'one', topics: ['t1'] },
      { entry: 'second', topics: [] },
      { entry: 'second', subentry: 'one', topics: ['t2'] },
    ];
    expect(getIndexDisplay(two, { text: 'first', selected: 0 })).toEqual({
      kind: 'topic',
      topic: 't1',
    });
  });

  // Measured (one reading): back from another tab, nothing is selected
  // and the list shows its top; the text stays.
  it('shows its top without a selection when chosen again', () => {
    expect(leaveIndexRows({ text: 'zebra 19', selected: 16, top: 3 })).toEqual({
      text: 'zebra 19',
      selected: -1,
      top: 0,
    });
  });
});
