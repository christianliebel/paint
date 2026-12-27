import {
  addTypedLetter,
  findTypedRow,
  getListKeyRow,
  keepRowInView,
  TREE_TYPED_SEARCH_PAUSE,
  TYPED_SEARCH_PAUSE,
} from './help-list-keys';

describe('the keys of the help list boxes', () => {
  // Measured in Topics Found: PgDn moves nine rows (0 to 9, then to the
  // last), PgUp likewise back (15 to 6), Home and End to the ends.
  it.each`
    key            | row   | expected
    ${'ArrowDown'} | ${0}  | ${1}
    ${'ArrowDown'} | ${19} | ${19}
    ${'ArrowUp'}   | ${0}  | ${0}
    ${'PageDown'}  | ${0}  | ${9}
    ${'PageDown'}  | ${9}  | ${18}
    ${'PageDown'}  | ${18} | ${19}
    ${'PageUp'}    | ${15} | ${6}
    ${'PageUp'}    | ${6}  | ${0}
    ${'Home'}      | ${12} | ${0}
    ${'End'}       | ${3}  | ${19}
    ${'PageDown'}  | ${-1} | ${9}
    ${'x'}         | ${3}  | ${undefined}
  `('moves $key from row $row to $expected', ({ key, row, expected }) => {
    expect(getListKeyRow(key, row, 20, 9)).toBe(expected);
  });

  it('moves nowhere in an empty list', () => {
    expect(getListKeyRow('End', -1, 0, 9)).toBeUndefined();
  });

  it.each`
    top  | row   | expected
    ${0} | ${9}  | ${0}
    ${0} | ${10} | ${1}
    ${5} | ${2}  | ${2}
    ${5} | ${19} | ${10}
  `(
    'shows row $row from row $top on at $expected',
    ({ top, row, expected }) => {
      expect(keepRowInView(top, row, 10)).toBe(expected);
    },
  );

  // Measured: a letter about a second after another is joined to it, one
  // two seconds after it begins a new search; the pause lies between.
  it.each`
    after                     | text
    ${1000}                   | ${'be'}
    ${TYPED_SEARCH_PAUSE}     | ${'be'}
    ${TYPED_SEARCH_PAUSE + 1} | ${'e'}
    ${2000}                   | ${'e'}
  `('makes "$text" of b and e $after ms apart', ({ after, text }) => {
    const search = addTypedLetter(undefined, 'B', 100);
    expect(search).toEqual({ text: 'b', time: 100 });
    expect(addTypedLetter(search, 'e', 100 + after).text).toBe(text);
  });

  // Measured in the tree view, in the help program showing Windows' own
  // help: two letters joined 0.8 to 1 s apart, not from 1.005 s.
  it.each`
    after   | text
    ${800}  | ${'pu'}
    ${900}  | ${'pu'}
    ${1000} | ${'pu'}
    ${1005} | ${'u'}
    ${1500} | ${'u'}
  `(
    'makes "$text" of p and u $after ms apart in the tree',
    ({ after, text }) => {
      const search = addTypedLetter(undefined, 'p', 0, TREE_TYPED_SEARCH_PAUSE);
      expect(
        addTypedLetter(search, 'u', after, TREE_TYPED_SEARCH_PAUSE).text,
      ).toBe(text);
    },
  );

  const titles = ['Alpha', 'Beta one', 'Beta two', 'Gamma', 'beta three'];

  // Measured: a letter after a pause and letters typed together select
  // the first topic from the top beginning with them; the same letter
  // again goes on to the next one and wraps; a search no topic begins
  // with changes nothing.
  it.each`
    selected | text        | expected
    ${0}     | ${'b'}      | ${1}
    ${2}     | ${'b'}      | ${1}
    ${4}     | ${'b'}      | ${1}
    ${3}     | ${'a'}      | ${0}
    ${2}     | ${'be'}     | ${1}
    ${4}     | ${'be'}     | ${1}
    ${3}     | ${'beta t'} | ${2}
    ${0}     | ${'bx'}     | ${undefined}
    ${0}     | ${'z'}      | ${undefined}
    ${1}     | ${'bb'}     | ${2}
    ${2}     | ${'bbb'}    | ${4}
    ${4}     | ${'bb'}     | ${1}
    ${0}     | ${'zz'}     | ${undefined}
  `(
    'finds "$text" from row $selected at $expected',
    ({ selected, text, expected }) => {
      expect(findTypedRow(titles, selected, text)).toBe(expected);
    },
  );
});
