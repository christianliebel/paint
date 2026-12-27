import { HELP_CONTENT } from '../data/help-topics';
import { TEST_HELP } from '../testing/help-content';
import {
  type ContentsCommand,
  type ContentsState,
  getBookTopics,
  getContentsRows,
  getContentsStep,
  getFirstContentsState,
  showContentsAgain,
} from './help-contents';

/**
 * Applies the commands one after the other and returns the state after
 * each, with the topic that each showed.
 */
function run(...commands: ContentsCommand[]) {
  let state = getFirstContentsState(TEST_HELP);
  return commands.map((command) => {
    const step = getContentsStep(TEST_HELP, state, command);
    state = step.state;
    return { ...describeState(state), display: step.display };
  });
}

function describeState({
  expanded,
  selected,
  button,
  topicLine,
  top,
}: ContentsState) {
  return {
    open: [...expanded].join(' '),
    selected,
    button,
    line: topicLine ? 'topic' : 'book',
    top,
  };
}

describe('the Contents tab', () => {
  it('shows nothing and selects nothing without content', () => {
    const state = getFirstContentsState(HELP_CONTENT);
    expect(describeState(state)).toEqual({
      open: '',
      selected: undefined,
      button: 'Open',
      line: 'book',
      top: 0,
    });
    expect(getContentsRows(HELP_CONTENT, state.expanded)).toEqual([]);
    expect(getContentsStep(HELP_CONTENT, state, 'Enter')).toEqual({ state });
  });

  // Measured: a session begins with every book closed, the first selected.
  it('starts with the books closed and the first one selected', () => {
    const state = getFirstContentsState(TEST_HELP);
    expect(describeState(state)).toEqual({
      open: '',
      selected: '0',
      button: 'Open',
      line: 'book',
      top: 0,
    });
    expect(
      getContentsRows(TEST_HELP, state.expanded).map((row) => row.caption),
    ).toEqual(['Book 1', 'Book 2']);
  });

  it('lists the entries of open books below them, one level further in', () => {
    expect(
      getContentsRows(TEST_HELP, new Set(['1', '1.1'])).map(
        ({ id, level, caption, topic, open }) =>
          `${id} ${level} ${caption} ${topic ?? (open ? 'open' : 'closed')}`,
      ),
    ).toEqual([
      '0 1 Book 1 closed',
      '1 1 Book 2 open',
      '1.0 2 Topic 2.1 t21',
      '1.1 2 Book 2.2 open',
      '1.1.0 3 Topic 2.2.1 t221',
    ]);
    expect(getContentsRows(TEST_HELP, new Set(['0']))[2].caption).toBe(
      'Topic 1.2 in the book',
    );
  });

  // Measured (twice): the button follows the selection, not the book.
  it('opens with Right and closes with Left, keeping the caption', () => {
    expect(
      run('ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft').map(
        ({ open, selected, button, line }) =>
          `${open}|${selected}|${button}|${line}`,
      ),
    ).toEqual([
      '0|0|Open|book',
      '0|0.0|Display|topic',
      '0|0|Close|book',
      '|0|Close|book',
    ]);
  });

  // Measured: + opens and - closes the book, the button keeps its caption.
  it('opens with plus and closes with minus', () => {
    expect(
      run('plus', 'minus').map((step) => `${step.open}|${step.button}`),
    ).toEqual(['0|Open', '|Open']);
    // Measured: star opens a closed book and does nothing on an open one.
    expect(run('star', 'star').map((step) => step.open)).toEqual(['0', '0']);
    // Measured: + and - on a topic do nothing.
    expect(
      run('Enter', 'ArrowDown', 'plus', 'minus').map((step) => step.open),
    ).toEqual(['0', '0', '0', '0']);
    // Measured in Windows' own help: but it opens the closed books inside
    // an open book.
    expect(run('ArrowDown', 'plus', 'star')[2].open).toBe('1 1.1');
    // Measured: plus on an open book and minus on a closed one change
    // nothing.
    expect(
      run('plus', 'plus', 'minus', 'minus').map((step) => step.open),
    ).toEqual(['0', '0', '', '']);
    // Measured: Left on a closed book at the top level does nothing.
    expect(run('ArrowLeft')[0]).toMatchObject({ open: '', selected: '0' });
  });

  // Measured: Backspace on a topic goes to its book, which stays open; on a
  // book at the top level it does nothing.
  it('goes to the book of a topic with Backspace', () => {
    expect(
      run('Backspace', 'ArrowRight', 'ArrowRight', 'Backspace').map(
        ({ open, selected }) => `${open}|${selected}`,
      ),
    ).toEqual(['|0', '0|0', '0|0.0', '0|0']);
  });

  it('stays on an open book without entries with Right (not measured)', () => {
    const content = {
      books: [
        { title: 'Empty', entries: [] },
        { title: 'Next', entries: [] },
      ],
      topics: [],
    };
    let state = getFirstContentsState(content);
    state = getContentsStep(content, state, 'ArrowRight').state;
    expect([...state.expanded]).toEqual(['0']);
    state = getContentsStep(content, state, 'ArrowRight').state;
    expect(state.selected).toBe('0');
  });

  it('opens the books inside a book with star', () => {
    expect(run('ArrowDown', 'star')[1].open).toBe('1 1.1');
  });

  // Measured in Windows' own help: star that opens books inside ends the
  // view at the book's last entry, the book selected out of view, also
  // where the rows after it showed, whether the book is closed or open
  // and whether none or some of the books inside are open; star that
  // opens only the book makes it the top row, or ends the view at its
  // last entry from above the view; with all of them open star does
  // nothing. The book has `before` books above it; `scroll` is the top
  // row given before the last step, as the scroll bar does.
  it.each`
    before | steps                                                          | scroll       | top
    ${0}   | ${['star']}                                                    | ${undefined} | ${7}
    ${0}   | ${['star', 'star']}                                            | ${undefined} | ${7}
    ${2}   | ${['star']}                                                    | ${undefined} | ${9}
    ${13}  | ${['star', 'star']}                                            | ${0}         | ${0}
    ${0}   | ${['plus', 'star']}                                            | ${undefined} | ${7}
    ${0}   | ${['plus', 'ArrowDown', 'plus', 'Backspace', 'minus', 'star']} | ${undefined} | ${7}
    ${0}   | ${['plus', 'ArrowDown', 'plus', 'Backspace', 'star']}          | ${undefined} | ${7}
    ${0}   | ${['star', 'minus', 'star']}                                   | ${undefined} | ${0}
    ${13}  | ${['star', 'minus', 'star']}                                   | ${13}        | ${13}
    ${13}  | ${['star', 'minus', 'star']}                                   | ${11}        | ${13}
    ${13}  | ${['star', 'minus', 'star']}                                   | ${8}         | ${13}
    ${13}  | ${['star', 'minus', 'star']}                                   | ${2}         | ${13}
    ${13}  | ${['star', 'minus', 'star']}                                   | ${0}         | ${13}
    ${13}  | ${['star', 'minus', 'star']}                                   | ${16}        | ${20}
  `(
    'shows row $top on top after $steps below $before books from $scroll',
    ({ before, steps, scroll, top }) => {
      const inner = (book: number) => ({
        title: `Inner ${book}`,
        entries: Array.from({ length: 6 }, () => ({ topic: 't' })),
      });
      const empty = (title: string, count: number) =>
        Array.from({ length: count }, () => ({ title, entries: [] }));
      const content = {
        books: [
          ...empty('Before', before),
          { title: 'Outer', entries: [inner(0), inner(1), inner(2)] },
          ...empty('After', 20),
        ],
        topics: [],
      };
      let state = getFirstContentsState(content);
      const commands = [
        ...Array.from({ length: before }, () => 'ArrowDown'),
        ...steps,
      ] as ContentsCommand[];
      commands.forEach((command, index) => {
        if (index === commands.length - 1 && scroll !== undefined) {
          state = { ...state, top: scroll };
        }
        state = getContentsStep(content, state, command).state;
      });
      expect(state).toMatchObject({ selected: String(before), top });
      expect(state.expanded.size).toBe(4);
    },
  );

  // Measured, with a book of eight topics open below: a closed book of six
  // topics two rows above the view (a), the last book, of one topic, below
  // the view (b), the open book above the view (o, and e where Enter opened
  // it), a topic of it above the view (t). The push button does what Enter
  // does here. Measured as well: Alt+O on the book in view that plus opened
  // (p) closes it, the button still reading Open; Alt+L closes the book
  // above the view that Enter opened, which becomes the top row. Not
  // measured: Enter on a topic on the top row (s), where the view stays.
  const PAINT_LIKE = {
    books: [6, 0, 8, 0, 0, 0, 0, 0, 1].map((count, index) => ({
      title: `Book ${index + 1}`,
      entries: Array.from({ length: count }, () => ({ topic: 't' })),
    })),
    topics: [],
  };
  const SET_UPS: Record<string, [ContentsCommand[], number]> = {
    a: [['Home'], 2],
    b: [['End'], 0],
    o: [['Home', 'plus'], 2],
    e: [['Home', 'Enter'], 2],
    t: [['Home', 'plus', 'ArrowDown'], 2],
    p: [['Home', 'plus'], 0],
    s: [['Home', 'plus', 'ArrowDown'], 1],
  };
  it.each`
    setUp  | command         | top  | selected | open     | button       | line
    ${'a'} | ${'plus'}       | ${2} | ${'0'}   | ${true}  | ${'Open'}    | ${'book'}
    ${'a'} | ${'ArrowRight'} | ${2} | ${'0'}   | ${true}  | ${'Open'}    | ${'book'}
    ${'a'} | ${'star'}       | ${2} | ${'0'}   | ${true}  | ${'Open'}    | ${'book'}
    ${'a'} | ${'Enter'}      | ${2} | ${'0'}   | ${true}  | ${'Close'}   | ${'topic'}
    ${'a'} | ${'open'}       | ${2} | ${'0'}   | ${true}  | ${'Close'}   | ${'topic'}
    ${'b'} | ${'plus'}       | ${3} | ${'8'}   | ${true}  | ${'Open'}    | ${'book'}
    ${'b'} | ${'ArrowRight'} | ${3} | ${'8'}   | ${true}  | ${'Open'}    | ${'book'}
    ${'b'} | ${'star'}       | ${3} | ${'8'}   | ${true}  | ${'Open'}    | ${'book'}
    ${'b'} | ${'Enter'}      | ${3} | ${'8'}   | ${true}  | ${'Close'}   | ${'topic'}
    ${'b'} | ${'open'}       | ${3} | ${'8'}   | ${true}  | ${'Close'}   | ${'topic'}
    ${'o'} | ${'minus'}      | ${0} | ${'0'}   | ${false} | ${'Open'}    | ${'book'}
    ${'o'} | ${'ArrowLeft'}  | ${0} | ${'0'}   | ${false} | ${'Open'}    | ${'book'}
    ${'o'} | ${'Enter'}      | ${0} | ${'0'}   | ${false} | ${'Open'}    | ${'book'}
    ${'o'} | ${'close'}      | ${2} | ${'0'}   | ${true}  | ${'Open'}    | ${'book'}
    ${'t'} | ${'Enter'}      | ${1} | ${'0.0'} | ${true}  | ${'Display'} | ${'book'}
    ${'p'} | ${'open'}       | ${0} | ${'0'}   | ${false} | ${'Open'}    | ${'book'}
    ${'e'} | ${'close'}      | ${0} | ${'0'}   | ${false} | ${'Open'}    | ${'book'}
    ${'e'} | ${'open'}       | ${2} | ${'0'}   | ${true}  | ${'Close'}   | ${'topic'}
    ${'s'} | ${'Enter'}      | ${1} | ${'0.0'} | ${true}  | ${'Display'} | ${'topic'}
  `(
    'shows row $top on top after $command in set-up $setUp',
    ({ setUp, command, top, selected, open, button, line }) => {
      const [steps, scroll] = SET_UPS[setUp as string];
      let state = getFirstContentsState(PAINT_LIKE);
      const all: ContentsCommand[] = ['ArrowDown', 'ArrowDown', 'plus'];
      for (const step of [...all, ...steps]) {
        state = getContentsStep(PAINT_LIKE, state, step).state;
      }
      state = getContentsStep(
        PAINT_LIKE,
        { ...state, top: scroll },
        command,
      ).state;
      expect(describeState(state)).toMatchObject({
        top,
        selected,
        button,
        line,
      });
      expect(state.expanded.has(selected.split('.')[0])).toBe(open);
    },
  );

  // Not measured: a book one row above the view, or one whose last entry
  // does not show then, or lies above the view, which becomes the top row.
  it.each`
    topics | scroll | top
    ${6}   | ${1}   | ${1}
    ${20}  | ${2}   | ${0}
    ${1}   | ${2}   | ${0}
  `(
    'shows row $top on top after plus on a book of $topics above the view at $scroll',
    ({ topics, scroll, top }) => {
      const book = (title: string, count: number) => ({
        title,
        entries: Array.from({ length: count }, () => ({ topic: 't' })),
      });
      const content = {
        books: [book('First', topics), book('Second', 0), book('Third', 14)],
        topics: [],
      };
      let state = getFirstContentsState(content);
      for (const step of ['ArrowDown', 'ArrowDown', 'plus', 'Home'] as const) {
        state = getContentsStep(content, state, step).state;
      }
      state = getContentsStep(content, { ...state, top: scroll }, 'plus').state;
      expect(state).toMatchObject({ selected: '0', top });
    },
  );

  // Measured (the first row only): the tab chosen again after plus left the
  // selected book two rows above the view made it the top row. Not
  // measured: a topic one row above the view, taken as the same; a
  // selection in view or below it, where the view stays here.
  it.each`
    selected  | scroll | top
    ${'0'}    | ${2}   | ${0}
    ${'0.0'}  | ${2}   | ${1}
    ${'0.1'}  | ${2}   | ${2}
    ${'2.13'} | ${2}   | ${2}
    ${'0'}    | ${0}   | ${0}
  `(
    'shows row $top on top for $selected from $scroll when chosen again',
    ({ selected, scroll, top }) => {
      const book = (title: string, count: number) => ({
        title,
        entries: Array.from({ length: count }, () => ({ topic: 't' })),
      });
      const content = {
        books: [book('First', 6), book('Second', 0), book('Third', 14)],
        topics: [],
      };
      const state = {
        ...getFirstContentsState(content),
        expanded: new Set(['0', '2']),
        selected,
        top: scroll,
      };
      expect(showContentsAgain(content, state).top).toBe(top);
    },
  );

  // Measured: Alt+O opens a book as Enter does, keeping it in view where
  // its entries do not fit below it.
  it('keeps a large book in view when Alt+O opens it', () => {
    const content = {
      books: [
        {
          title: 'Large',
          entries: Array.from({ length: 20 }, () => ({ topic: 't' })),
        },
      ],
      topics: [],
    };
    const state = getFirstContentsState(content);
    expect(getContentsStep(content, state, 'open').state).toMatchObject({
      top: 0,
      button: 'Close',
    });
  });

  it('keeps the view when the selected row is not in the tree', () => {
    const state = {
      ...getFirstContentsState(TEST_HELP),
      selected: 'x',
      top: 1,
    };
    expect(showContentsAgain(TEST_HELP, state)).toBe(state);
  });

  // Measured in Windows' own help: on a book whose entries fit, star
  // scrolls only as far as needed for the last entry, not at all where it
  // shows. The book of 12 topics stands on the seventh row here, where
  // the 4 rows scrolled bring its last topic to the last whole row.
  it.each`
    before | topics | top
    ${0}   | ${4}   | ${0}
    ${14}  | ${5}   | ${5}
    ${6}   | ${12}  | ${4}
  `(
    'scrolls to $top for star on a book of $topics topics below $before books',
    ({ before, topics, top }) => {
      const content = {
        books: [
          ...Array.from({ length: before }, () => ({
            title: 'Before',
            entries: [],
          })),
          {
            title: 'Book',
            entries: Array.from({ length: topics }, () => ({ topic: 't' })),
          },
          ...Array.from({ length: 20 }, () => ({
            title: 'After',
            entries: [],
          })),
        ],
        topics: [],
      };
      let state = getFirstContentsState(content);
      for (let row = 0; row < before; row++) {
        state = getContentsStep(content, state, 'ArrowDown').state;
      }
      state = getContentsStep(content, state, 'star').state;
      expect(state).toMatchObject({ selected: String(before), top });
    },
  );

  // Measured: Enter opens a book (Close, topic line), Enter again closes it.
  it('opens and closes a book with Enter and shows a topic', () => {
    expect(
      run('Enter', 'Enter', 'Enter', 'ArrowDown', 'Enter').map(
        ({ open, button, line, display }) =>
          `${open}|${button}|${line}|${display ?? ''}`,
      ),
    ).toEqual([
      '0|Close|topic|',
      '|Open|book|',
      '0|Close|topic|',
      '0|Display|topic|',
      '0|Display|topic|t11',
    ]);
  });

  // Measured: Alt+O opens (line of topics), Alt+L closes, each only while
  // the button shows that word.
  it('opens with Alt+O and closes with Alt+L only while the button says so', () => {
    expect(
      run('close', 'open', 'open', 'close', 'close').map(
        ({ open, button, line }) => `${open}|${button}|${line}`,
      ),
    ).toEqual([
      '|Open|book',
      '0|Close|topic',
      '0|Close|topic',
      '|Open|book',
      '|Open|book',
    ]);
  });

  it('goes from a topic to its book with Left', () => {
    const [, , , last] = run('Enter', 'ArrowDown', 'ArrowDown', 'ArrowLeft');
    expect(last.selected).toBe('0');
    expect(last.button).toBe('Close');
  });

  // Measured: a letter goes to the next row that begins with it.
  it('goes to the next row that begins with a letter', () => {
    expect(
      run(
        'Enter',
        { letter: 't' },
        { letter: 'T' },
        { letter: 'b' },
        { letter: 'x' },
      ).map((step) => step.selected),
    ).toEqual(['0', '0.0', '0.1', '1', '1']);
  });

  // Measured: letters typed together are searched from the row the first
  // of them went to, that row included.
  it('searches letters typed together from the selected row on', () => {
    expect(
      run(
        'Enter',
        { letter: 'bo' },
        { letter: 'to' },
        { letter: 'to' },
        { letter: 'tt' },
        { letter: 'tx' },
      ).map((step) => step.selected),
    ).toEqual(['0', '0', '0.0', '0.0', '0.1', '0.1']);
  });

  // Measured: a click only selects; a double click opens a closed book,
  // closes an open one and shows a topic.
  it('selects a clicked row and acts on a double click', () => {
    expect(
      run(
        { click: '1' },
        { doubleClick: '1' },
        { doubleClick: '1.0' },
        { click: 'x' },
        { doubleClick: '1' },
      ).map(
        ({ selected, open, button, display }) =>
          `${selected}|${open}|${button}|${display ?? ''}`,
      ),
    ).toEqual([
      '1||Open|',
      '1|1|Close|',
      '1.0|1|Display|t21',
      '1.0|1|Display|',
      '1||Open|',
    ]);
  });

  // Measured: PgDn and PgUp move by 14 rows and stop at the ends, Home
  // and End go to the first and the last row.
  it('keeps the selection in view', () => {
    const many = {
      books: Array.from({ length: 20 }, (_, index) => ({
        title: `Book ${index + 1}`,
        entries: [],
      })),
      topics: [],
    };
    let state = getFirstContentsState(many);
    const shown = (
      ['PageDown', 'ArrowDown', 'End', 'Home', 'PageUp'] as const
    ).map((key) => {
      state = getContentsStep(many, state, key).state;
      return `${state.selected}@${state.top}`;
    });
    expect(shown).toEqual(['14@0', '15@1', '19@5', '0@0', '0@0']);
  });

  // Measured: Enter on the sixth row opened a book of eight topics and the
  // list scrolled so that its last topic was the bottom row.
  it('scrolls an opened book into view, the book itself kept in view', () => {
    const book = (topics: number) => ({
      title: `Book of ${topics}`,
      entries: Array.from({ length: topics }, (_, index) => ({
        topic: `t${index}`,
      })),
    });
    const content = {
      books: [
        book(6),
        book(1),
        book(8),
        book(0),
        book(0),
        book(0),
        book(0),
        book(0),
        book(0),
      ],
      topics: [],
    };
    let state = getFirstContentsState(content);
    state = getContentsStep(content, state, 'Enter').state;
    state = getContentsStep(content, state, { click: '2' }).state;
    state = getContentsStep(content, state, 'Enter').state;
    // The third book is row 8 of 23; its last topic is row 16, the bottom
    // one of the 15 shown from row 2, which puts the book on the sixth row
    // from the top (counted from 0), as measured.
    expect(state.top).toBe(2);
    const tall = { books: [book(30)], topics: [] };
    const opened = getContentsStep(tall, getFirstContentsState(tall), 'Enter');
    expect(opened.state.top).toBe(0);
  });

  it('gives the topics of a book and its books, for Print...', () => {
    expect(getBookTopics(TEST_HELP, '1')).toEqual(['t21', 't221']);
    expect(getBookTopics(TEST_HELP, '1.1')).toEqual(['t221']);
    expect(getBookTopics(TEST_HELP, '0')).toEqual(['t11', 't12', 't13']);
  });
});
