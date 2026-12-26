import { HELP_CONTENT } from '../data/help-topics';
import { TEST_HELP } from '../testing/help-content';
import {
  type ContentsCommand,
  type ContentsState,
  getBookTopics,
  getContentsRows,
  getContentsStep,
  getFirstContentsState,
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
    // Not even the books inside an open book.
    expect(run('ArrowDown', 'plus', 'star')[2].open).toBe('1');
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

  it('opens the books inside a book with star (not measured)', () => {
    expect(run('ArrowDown', 'star')[1].open).toBe('1 1.1');
  });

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

  // Measured: Alt+O opens (book line), Alt+L closes, each only while the
  // button shows that word.
  it('opens with Alt+O and closes with Alt+L only while the button says so', () => {
    expect(
      run('close', 'open', 'open', 'close', 'close').map(
        ({ open, button, line }) => `${open}|${button}|${line}`,
      ),
    ).toEqual([
      '|Open|book',
      '0|Close|book',
      '0|Close|book',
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
