import type {
  HelpBook,
  HelpContent,
  HelpContentsTopic,
} from '../data/help-topics';
import { findHelpTopic } from './help-content';
import { getEntryByLetter } from './list-keys';

/**
 * How many rows the tree view of the Contents tab shows at once.
 *
 * Measured in Windows 95 Paint: rows of 18 pixels, exactly 15 inside the
 * tree view's white box of 271 rows of pixels; with more rows a vertical
 * scroll bar appears at its right.
 */
export const CONTENTS_ROWS = 15;

/**
 * A row of the tree view: a book or a topic, with its depth (1 for the
 * books of the first level) and its id, the place of its entry in the
 * books ("0", "0.2", ...).
 */
export interface ContentsRow {
  id: string;
  level: number;
  caption: string;
  /**
   * The topic of a topic's row, nothing for a book.
   */
  topic?: string;
  /**
   * Whether a book shows its entries.
   */
  open: boolean;
}

/**
 * The caption of the push button that shows the selected entry.
 */
export type ContentsButton = 'Open' | 'Close' | 'Display';

/**
 * What the Contents tab shows: the books that are open, the selected row,
 * the caption of the first push button, whether the line above the tree
 * view speaks of topics (else of books), and the first row that shows.
 */
export interface ContentsState {
  expanded: ReadonlySet<string>;
  selected?: string;
  button: ContentsButton;
  topicLine: boolean;
  top: number;
}

/**
 * What can be done to the tree view: keys, the push button's Alt+letter
 * (`open`, `close`), letters typed (one, or several typed together), a
 * click on a row and a double click on it.
 */
export type ContentsCommand =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'Home'
  | 'End'
  | 'PageUp'
  | 'PageDown'
  | 'ArrowRight'
  | 'ArrowLeft'
  | 'Backspace'
  | 'plus'
  | 'minus'
  | 'star'
  | 'Enter'
  | 'open'
  | 'close'
  | { letter: string }
  | { click: string }
  | { doubleClick: string };

/**
 * What a command did: the new state, and the topic to show, if it shows
 * one.
 */
export interface ContentsStep {
  state: ContentsState;
  display?: string;
}

function isBook(entry: HelpBook | HelpContentsTopic): entry is HelpBook {
  return 'entries' in entry;
}

/**
 * Returns the rows that the tree view shows: every book of the first
 * level, and the entries of each book that is open, below it.
 */
export function getContentsRows(
  content: HelpContent,
  expanded: ReadonlySet<string>,
): ContentsRow[] {
  const rows: ContentsRow[] = [];
  const add = (
    entries: readonly (HelpBook | HelpContentsTopic)[],
    prefix: string,
    level: number,
  ): void => {
    entries.forEach((entry, index) => {
      const id = prefix ? `${prefix}.${index}` : `${index}`;
      if (isBook(entry)) {
        const open = expanded.has(id);
        rows.push({ id, level, caption: entry.title, open });
        if (open) {
          add(entry.entries, id, level + 1);
        }
      } else {
        rows.push({
          id,
          level,
          caption:
            entry.caption ??
            findHelpTopic(content, entry.topic)?.title ??
            entry.topic,
          topic: entry.topic,
          open: false,
        });
      }
    });
  };
  add(content.books, '', 1);
  return rows;
}

/**
 * Returns the ids of a book's own books and of theirs.
 */
function getInnerBooks(content: HelpContent, id: string): string[] {
  let entries: readonly (HelpBook | HelpContentsTopic)[] = content.books;
  let book: HelpBook | undefined;
  for (const index of id.split('.').map(Number)) {
    const entry = entries[index];
    book = entry && isBook(entry) ? entry : undefined;
    entries = book?.entries ?? [];
  }
  return entries.flatMap((entry, index) =>
    isBook(entry)
      ? [`${id}.${index}`, ...getInnerBooks(content, `${id}.${index}`)]
      : [],
  );
}

/**
 * Returns the topics of a book and of the books inside it, in their order:
 * what Print... prints for a selected book.
 */
export function getBookTopics(content: HelpContent, id: string): string[] {
  const parts = id.split('.');
  const parents = parts.map((_, index) => parts.slice(0, index + 1).join('.'));
  const expanded = new Set([...parents, ...getInnerBooks(content, id)]);
  return getContentsRows(content, expanded)
    .filter((row) => row.id.startsWith(`${id}.`))
    .flatMap((row) => (row.topic ? [row.topic] : []));
}

/**
 * Returns the caption of the first push button for a row: Display for a
 * topic, Close for an open book, Open for a closed one.
 */
function getButton(row: ContentsRow | undefined): ContentsButton {
  if (row?.topic) {
    return 'Display';
  }
  return row?.open ? 'Close' : 'Open';
}

/**
 * Returns what the Contents tab shows when the help starts.
 *
 * Measured in Windows 95 Paint: at the first opening in a session every
 * book is closed and the first one is selected, the button reads "Open".
 * Not measured: a help without books, which selects nothing here.
 */
export function getFirstContentsState(content: HelpContent): ContentsState {
  const rows = getContentsRows(content, new Set());
  return {
    expanded: new Set(),
    selected: rows[0]?.id,
    button: getButton(rows[0]),
    topicLine: !!rows[0]?.topic,
    top: 0,
  };
}

/**
 * Returns the first row to show so that the given row shows, scrolling no
 * further than needed.
 */
function keepShown(index: number, top: number, count: number): number {
  const last = Math.max(0, count - CONTENTS_ROWS);
  if (index < top) {
    return index;
  }
  if (index >= top + CONTENTS_ROWS) {
    return Math.min(index - CONTENTS_ROWS + 1, last);
  }
  return Math.min(top, last);
}

/**
 * Returns the first row to show after a book was opened: its last entry
 * shows if it can, but the book itself stays in view, unless `toEnd`
 * says that the view ends at that entry whatever it hides, see
 * openAllBooks(). Where the last entry shows already, the view stays,
 * also where that leaves the book above it.
 *
 * Measured in Windows 95 Paint: Enter on the sixth row opened a book of
 * eight topics, and the list scrolled so that the last of them was the
 * bottom row (the book on the sixth row from the top). A closed book of
 * six topics two rows above the view, selected and scrolled out of it by
 * the scroll bar's down arrow: plus of the keypad, Right, Enter, the Open
 * push button and its underlined letter opened it and the view did not
 * scroll, its second topic on the top row, the book selected out of view
 * (2 of 2 each). The last book, of one topic, selected below the view:
 * each of them, and star, opened it and the view scrolled to its end, the
 * topic on the last whole row (2 of 2 each). Not measured, and as this
 * rule says here: a book one row or more than two rows above the view
 * whose last entry shows, where the view stays as well; a book above the
 * view whose last entry does not show then, which becomes the top row; a
 * book below the view with more entries or not at the end of the list.
 */
function showOpened(
  rows: ContentsRow[],
  bookIndex: number,
  top: number,
  toEnd = false,
): number {
  const level = rows[bookIndex].level;
  let lastChild = bookIndex;
  while (rows[lastChild + 1] && rows[lastChild + 1].level > level) {
    lastChild++;
  }
  const wanted = keepShown(lastChild, top, rows.length);
  return toEnd || wanted === top ? wanted : Math.min(wanted, bookIndex);
}

/**
 * Returns the state of the Contents tab when it is chosen again: a
 * selected row above the view becomes the top row.
 *
 * Measured in Windows 95 Paint: after plus had opened a book above the
 * view, the book selected out of view, a click on the Index tab and one
 * back on the Contents tab brought the book to the top row (1 reading).
 * Not measured: a selected topic above the view, which becomes the top
 * row here as well; a selected row below the view or in view, where the
 * view stays here.
 */
export function showContentsAgain(
  content: HelpContent,
  state: ContentsState,
): ContentsState {
  const index = getContentsRows(content, state.expanded).findIndex(
    (row) => row.id === state.selected,
  );
  return index >= 0 && index < state.top ? { ...state, top: index } : state;
}

/**
 * Applies a change of the open books and the selection and returns the
 * new state, with the button's caption kept unless `button` says how.
 */
function settle(
  content: HelpContent,
  state: ContentsState,
  change: {
    expanded?: ReadonlySet<string>;
    selected?: string;
    button?: 'row' | ContentsButton;
    topicLine?: boolean;
    opened?: string;
    toEnd?: boolean;
  },
): ContentsState {
  const expanded = change.expanded ?? state.expanded;
  const selected = change.selected ?? state.selected;
  const rows = getContentsRows(content, expanded);
  const index = Math.max(
    0,
    rows.findIndex((row) => row.id === selected),
  );
  let button = state.button;
  if (change.button === 'row') {
    button = getButton(rows[index]);
  } else if (change.button) {
    button = change.button;
  }
  const opened = change.opened
    ? rows.findIndex((row) => row.id === change.opened)
    : -1;
  const top =
    opened >= 0
      ? showOpened(rows, opened, state.top, change.toEnd)
      : keepShown(index, state.top, rows.length);
  return {
    expanded,
    selected: rows[index]?.id,
    button,
    topicLine: change.topicLine ?? !!rows[index]?.topic,
    top,
  };
}

function withBook(
  expanded: ReadonlySet<string>,
  ids: readonly string[],
  open: boolean,
): ReadonlySet<string> {
  const next = new Set(expanded);
  ids.forEach((id) => (open ? next.add(id) : next.delete(id)));
  return next;
}

/**
 * Returns the row that a key that moves the selection selects, by its
 * index, or undefined for another key.
 */
function getMovedIndex(
  command: ContentsCommand,
  index: number,
  count: number,
): number | undefined {
  const page = CONTENTS_ROWS - 1;
  const steps: Partial<Record<string, number>> = {
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    Home: 0,
    End: count - 1,
    PageUp: index - page,
    PageDown: index + page,
  };
  const step = typeof command === 'string' ? steps[command] : undefined;
  return step === undefined
    ? undefined
    : Math.min(Math.max(step, 0), count - 1);
}

/**
 * Returns the state of the Contents tab as Help Topics shows it again
 * after the selected topic was shown: a topic above the view becomes the
 * top row, and the line above the tree speaks of books.
 *
 * Measured in Windows 95 Paint: Enter or the Display push button's
 * underlined letter on a topic two rows above the view, then Help Topics
 * shown again by the topic window's push button: the topic on the top
 * row, the line of books (2 of 2 each). Whether the list had scrolled
 * before Help Topics hid could not be told; it does at once here. Not
 * measured: a topic in view or below it, where nothing changes here.
 */
function showTopicAgain(
  content: HelpContent,
  state: ContentsState,
): ContentsState {
  const shown = showContentsAgain(content, state);
  return shown === state ? state : { ...shown, topicLine: false };
}

/**
 * Opens or closes the selected book with Enter or a double click, or shows
 * the selected topic.
 */
function toggleOrDisplay(
  content: HelpContent,
  state: ContentsState,
  row: ContentsRow,
): ContentsStep {
  if (row.topic) {
    return { state: showTopicAgain(content, state), display: row.topic };
  }
  const open = !row.open;
  return {
    state: settle(content, state, {
      expanded: withBook(state.expanded, [row.id], open),
      button: open ? 'Close' : 'Open',
      topicLine: open,
      opened: open ? row.id : undefined,
    }),
  };
}

/**
 * Returns what a command does to the Contents tab.
 *
 * Measured in Windows 95 Paint (each reading twice): Right on a closed
 * book opens it and the selection stays, on an open book it goes to its
 * first topic; Left on a topic goes to its book, on an open book it closes
 * it; Backspace on a topic goes to its book, on a book at the top level
 * it does nothing; + and - of the keypad open and close the selected
 * book, * opens a closed one (one level, in a help whose books hold no
 * books) and does nothing on an open one; Enter on a book opens or closes
 * it and on a topic shows it, as a double click on the picture or the
 * caption does; a click there, or left of the picture, only selects the
 * row (a double click left of it opens the book), a click right of the
 * caption or below the last row does nothing; Space does nothing. A
 * letter goes to the next row that begins with it, letters typed together
 * as getTypedRow() says. At the first opening the first book is selected
 * and every book is closed.
 *
 * The caption of the first push button follows the selection, not the
 * book's state: Right on a closed book opens it but the button still reads
 * "Open"; Left or - on the open book closes it and the button keeps
 * "Close". Enter, Alt+O and Alt+L set it anew. Alt+O and Alt+L act
 * only while the button shows that word: Alt+L closes the selected book;
 * Alt+O opens a closed one as Enter does, the button then reading Close,
 * in view, above and below the view (3 of 3 and 2 of 2), and closes one
 * that plus opened, the button still reading Open (2 of 2). Alt+C does
 * nothing; letters without Alt only go to a row (c, d, l and o, one
 * reading each). Alt+L on the open book above the view closed it and made
 * it the top row (one reading). The line above the tree speaks of topics
 * while a topic is selected, and after Enter, Alt+O or the Open push
 * button opened a book until something else is done; else of books. Not
 * measured: Alt+O on a book that Right or star opened, which closes it
 * here as after plus; where the view goes when Alt+O closes a book above
 * it, which becomes the top row here, as after Alt+L.
 *
 * Measured as well: Home and End select the first and the last row, PgDn
 * and PgUp move by 14 rows, one less than the tree shows, and stop at the
 * ends; + on an open book, - on a closed one, + and - on a topic, and
 * Left on a closed book at the top level do nothing.
 * Measured in Windows' own help, which the same program shows, for books
 * inside books (2 of 2 each unless said): Right on a closed one opens it
 * and the button keeps "Open", on the open one it selects its first
 * entry; Left on an entry goes to the book it lies in, on an open book it
 * closes it, on a closed one it goes to the book it lies in, as Backspace
 * does; + and - open and close it, the button keeps "Open"; * opens it
 * and every book inside, see openAllBooks(). Not measured, as no such
 * book was found: Right on an open book without entries (stays on it
 * here).
 */
export function getContentsStep(
  content: HelpContent,
  state: ContentsState,
  command: ContentsCommand,
): ContentsStep {
  const rows = getContentsRows(content, state.expanded);
  if (rows.length === 0) {
    return { state };
  }
  if (typeof command === 'object' && !('letter' in command)) {
    const target = 'click' in command ? command.click : command.doubleClick;
    const clicked = rows.find((candidate) => candidate.id === target);
    if (!clicked) {
      return { state };
    }
    const selectedState = settle(content, state, {
      selected: clicked.id,
      button: 'row',
    });
    return 'click' in command
      ? { state: selectedState }
      : toggleOrDisplay(content, selectedState, clicked);
  }

  const index = Math.max(
    0,
    rows.findIndex((row) => row.id === state.selected),
  );
  const moved = getMovedIndex(command, index, rows.length);
  if (moved !== undefined) {
    return {
      state: settle(content, state, {
        selected: rows[moved].id,
        button: 'row',
      }),
    };
  }
  if (typeof command === 'object') {
    const next = getTypedRow(
      rows.map((candidate) => candidate.caption),
      index,
      command.letter,
    );
    return next === undefined
      ? { state }
      : {
          state: settle(content, state, {
            selected: rows[next].id,
            button: 'row',
          }),
        };
  }
  return getBookStep(content, state, rows, index, command) ?? { state };
}

/**
 * Returns the row that typed letters select in the tree view, or nothing:
 * a single letter, or the same letter typed again, goes to the next row
 * beginning with it, wrapping; letters typed together are searched from
 * the selected row on, that row included, as the first of them has moved
 * the selection already.
 *
 * Measured in Windows 95 Paint (one reading each): "co" typed together
 * from a row beginning with "Co" stays on it, "wo" from one beginning with
 * "Wo" goes to the next; the same letter typed again goes to the next
 * row beginning with it, as here; two different letters join when typed
 * up to a second apart, see TREE_TYPED_SEARCH_PAUSE.
 */
function getTypedRow(
  captions: readonly string[],
  index: number,
  text: string,
): number | undefined {
  const letter = text.charAt(0);
  if ([...text].every((typed) => typed === letter)) {
    return getEntryByLetter(captions, index, letter);
  }
  const wanted = text.toLocaleLowerCase();
  for (let step = 0; step < captions.length; step++) {
    const row = (index + step) % captions.length;
    if (captions[row].toLocaleLowerCase().startsWith(wanted)) {
      return row;
    }
  }
  return undefined;
}

/**
 * Returns the step that selects a row, or nothing without one or for a row
 * that does not lie deeper than the given level: the first row in an open
 * book for the right arrow, the book around a row for the left arrow.
 */
function selectRow(
  content: HelpContent,
  state: ContentsState,
  row: ContentsRow | undefined,
  above = 0,
): ContentsStep | undefined {
  return row && row.level > above
    ? { state: settle(content, state, { selected: row.id, button: 'row' }) }
    : undefined;
}

/**
 * Returns the step that opens books and selects the given row's id as the
 * one that was opened, see settle().
 */
function openBooks(
  content: HelpContent,
  state: ContentsState,
  row: ContentsRow,
  ids: string[],
  how: { button?: ContentsButton; topicLine?: boolean; toEnd?: boolean } = {},
): ContentsStep {
  return {
    state: settle(content, state, {
      expanded: withBook(state.expanded, ids, true),
      opened: row.id,
      ...how,
    }),
  };
}

/**
 * Returns whether the given row lies above the view.
 */
function isAboveView(
  content: HelpContent,
  state: ContentsState,
  row: ContentsRow,
): boolean {
  return (
    getContentsRows(content, state.expanded).findIndex(
      (candidate) => candidate.id === row.id,
    ) < state.top
  );
}

/**
 * Returns the step that closes the given row's book.
 */
function closeBook(
  content: HelpContent,
  state: ContentsState,
  row: ContentsRow,
  button?: ContentsButton,
): ContentsStep {
  return {
    state: settle(content, state, {
      expanded: withBook(state.expanded, [row.id], false),
      button,
    }),
  };
}

/**
 * Returns the row of the book that the given row lies in, if any.
 */
function getParentRow(
  rows: ContentsRow[],
  index: number,
): ContentsRow | undefined {
  const { level } = rows[index];
  return rows
    .slice(0, index)
    .reverse()
    .find((candidate) => candidate.level < level);
}

/**
 * Returns what the keys that open, close and step into books do, see
 * getContentsStep(), or nothing for a key that does nothing here.
 */
function getBookStep(
  content: HelpContent,
  state: ContentsState,
  rows: ContentsRow[],
  index: number,
  command: ContentsCommand,
): ContentsStep | undefined {
  const row = rows[index];
  const book = row.topic ? undefined : row;
  switch (command) {
    case 'Enter':
      return toggleOrDisplay(content, state, row);
    case 'ArrowRight':
      return book?.open
        ? selectRow(content, state, rows[index + 1], row.level)
        : book && openBooks(content, state, book, [book.id]);
    case 'ArrowLeft':
      return book?.open
        ? closeBook(content, state, book)
        : selectRow(content, state, getParentRow(rows, index));
    case 'Backspace':
      return selectRow(content, state, getParentRow(rows, index));
    default:
      return book && getToggleStep(content, state, book, command);
  }
}

/**
 * Returns the step of star on a book: it opens the book and every book
 * inside it; where all of them are open already, it does nothing. Where
 * it opens a book inside, or the book lies above the view, the view ends
 * at the book's last entry, the deepest open, scrolling no further than
 * needed, even where that hides the book, which stays selected; else the
 * book stays in view, as after plus, as the top row where its entries do
 * not fit below it.
 *
 * Measured in Windows' own help, which the same program shows (2 of 2
 * each unless said): star on a closed book holding closed books opened it
 * and every book inside it down to the deepest, the view ended at the
 * book's last entry and the selected book was out of view (3 of 3), also
 * where the rows after the book showed already; the same with one of four
 * books inside open, and on an open book whose books inside were closed;
 * star again with everything open changed nothing. Star on a closed book
 * whose books inside were all still open made the book the top row, from
 * the view's rows 0, 2, 5, 11 and 13; with the book above the view the
 * view ended at its last entry. On a book whose entries fit in the view
 * the list scrolled only as far as needed for its last entry, not at all
 * where that showed: a book of 4 topics on the top row kept the view, one
 * of 5 topics on the last whole row brought its last topic to the last
 * whole row, one of 12 topics at the top level scrolled by 4 rows. Known
 * difference: a horizontal scroll bar showed where a row was wider than
 * the list, which the tree view here does not have, and the last entry
 * ended on the last whole row above it. In the readings with books inside
 * the original showed 14 whole rows where this one shows 15, its top row
 * one entry further down the list than here; a closed book of 3 topics,
 * one of them wider than the list, on the view's row 11 with row 2 on
 * top: star brought up the bar and the view scrolled by one row, so that
 * its last topic was the last whole row above the bar, where the view
 * stays here. A star that opened only the book, its books inside already
 * open, where its open subtree fit in the view, scrolled only as far as
 * the last entry of its subtree needed, in view and from below the view,
 * the book staying in view (2 of 2 each), as here. Not measured: a book
 * larger than the view whose last entry already shows; a closed book
 * without books inside and with more entries than the view shows, which
 * becomes the top row here, as after plus.
 * Measured in Windows 95 Paint: star on a closed book of six topics two
 * rows above the view kept the view, the book selected out of view, and on
 * the last book, of one topic, below the view it scrolled the view to its
 * end, as plus does (2 of 2 each), see showOpened().
 */
function openAllBooks(
  content: HelpContent,
  state: ContentsState,
  book: ContentsRow,
): ContentsStep | undefined {
  const inner = getInnerBooks(content, book.id);
  const opensInner = inner.some((id) => !state.expanded.has(id));
  if (book.open && !opensInner) {
    return undefined;
  }
  return openBooks(content, state, book, [book.id, ...inner], {
    toEnd: opensInner || isAboveView(content, state, book),
  });
}

/**
 * Returns what the keys that only open or close a book do: plus, minus,
 * star and the underlined letters of Open and Close, or nothing.
 */
function getToggleStep(
  content: HelpContent,
  state: ContentsState,
  book: ContentsRow,
  command: ContentsCommand,
): ContentsStep | undefined {
  switch (command) {
    case 'plus':
      return book.open ? undefined : openBooks(content, state, book, [book.id]);
    case 'star':
      return openAllBooks(content, state, book);
    case 'minus':
      return book.open ? closeBook(content, state, book) : undefined;
    case 'open':
      if (state.button !== 'Open') {
        return undefined;
      }
      return book.open
        ? closeBook(content, state, book)
        : openBooks(content, state, book, [book.id], {
            button: 'Close',
            topicLine: true,
          });
    case 'close':
      return state.button === 'Close'
        ? closeBook(content, state, book, 'Open')
        : undefined;
    default:
      return undefined;
  }
}
