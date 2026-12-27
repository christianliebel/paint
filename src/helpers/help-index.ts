import type { HelpContent } from '../data/help-topics';
import { compareHelpText } from './help-content';

/**
 * How many rows the list of the Index tab shows at once, and how many rows
 * PgDn and PgUp move its selection.
 *
 * Measured in Windows 95 Paint: 17 rows of 13 pixels; PgDn moved the
 * selection by 16 rows.
 */
export const INDEX_ROWS = 17;
export const INDEX_PAGE = 16;

/**
 * A row of the Index tab's list: an entry, or a second-level entry
 * (indented below its entry), with the topics of its keyword.
 */
export interface IndexRow {
  entry: string;
  subentry?: string;
  topics: readonly string[];
}

/**
 * What the Index tab shows: the text of its field, the selected row (by
 * its index, or -1 for none) and the first row that shows.
 */
export interface IndexState {
  text: string;
  selected: number;
  top: number;
}

/**
 * What the Index tab shows when the help starts. Measured in Windows 95
 * Paint: at the first opening the field is empty and no entry is selected.
 */
export const FIRST_INDEX_STATE: Readonly<IndexState> = {
  text: '',
  selected: -1,
  top: 0,
};

/**
 * Returns the rows of the Index tab: every keyword of every topic, an
 * entry once with the topics of all its keywords, sorted, the second-level
 * entries below their entry, sorted too. An entry that only has
 * second-level entries is a row without topics.
 */
export function getIndexRows(content: HelpContent): IndexRow[] {
  interface Gathered {
    entry: string;
    topics: string[];
    subentries: Map<string, { subentry: string; topics: string[] }>;
  }
  const entries = new Map<string, Gathered>();
  for (const topic of content.topics) {
    for (const { entry, subentry } of topic.keywords) {
      const key = entry.toLocaleLowerCase();
      const first: Gathered = entries.get(key) ?? {
        entry,
        topics: [],
        subentries: new Map(),
      };
      entries.set(key, first);
      if (subentry) {
        const subkey = subentry.toLocaleLowerCase();
        const second = first.subentries.get(subkey) ?? { subentry, topics: [] };
        first.subentries.set(subkey, second);
        addOnce(second.topics, topic.id);
      } else {
        addOnce(first.topics, topic.id);
      }
    }
  }
  return [...entries.values()]
    .sort((a, b) => compareHelpText(a.entry, b.entry))
    .flatMap(({ entry, topics, subentries }) => [
      { entry, topics },
      ...[...subentries.values()]
        .sort((a, b) => compareHelpText(a.subentry, b.subentry))
        .map((second) => ({ entry, ...second })),
    ]);
}

function addOnce(list: string[], id: string): void {
  if (!list.includes(id)) {
    list.push(id);
  }
}

/**
 * Returns the text of a row as the field shows it: a second-level entry as
 * "entry, subentry".
 *
 * Measured in Windows 95 Paint: PgDn, PgUp and the arrows wrote the
 * selected entry into the field, a second-level one in this way.
 */
export function getIndexRowText({ entry, subentry }: IndexRow): string {
  return subentry ? `${entry}, ${subentry}` : entry;
}

/**
 * Returns the first row to show so that the row of the given index shows
 * on the list's second row, the row before it above it, as far as the
 * list can scroll.
 */
function showOnSecondRow(index: number, count: number): number {
  return Math.min(Math.max(index - 1, 0), Math.max(count - INDEX_ROWS, 0));
}

/**
 * Returns what the Index tab shows after the text of its field changed,
 * from what it showed before.
 *
 * Measured in Windows 95 Paint: each letter selects the first entry that
 * begins with the typed text, whatever the case, and scrolls it to the
 * list's second row (read for one, two and three letters, and for three in
 * capitals); Backspace searches again with the shorter text; a text that
 * no entry begins with leaves the selection on the last entry sorted
 * before it, and a text sorted after every entry selects the last one, on
 * the list's bottom row. An empty field, or a text sorted before every
 * entry ("!" or a digit), selects the first entry, at the top, once an
 * entry was selected; while none is selected yet, it selects nothing and
 * the list does not move.
 */
export function getIndexStateForText(
  rows: readonly IndexRow[],
  text: string,
  before: Pick<IndexState, 'selected' | 'top'>,
): IndexState {
  if (rows.length === 0) {
    return { text, selected: -1, top: 0 };
  }
  const wanted = text.toLocaleLowerCase();
  const texts = rows.map((row) => getIndexRowText(row).toLocaleLowerCase());
  let selected = wanted
    ? texts.findIndex((candidate) => candidate.startsWith(wanted))
    : -1;
  if (selected < 0) {
    selected = texts.filter((candidate) => candidate < wanted).length - 1;
  }
  if (selected < 0) {
    return before.selected < 0
      ? { text, selected: -1, top: before.top }
      : { text, selected: 0, top: 0 };
  }
  return { text, selected, top: showOnSecondRow(selected, rows.length) };
}

/**
 * Returns what a key in the field or the list does to the Index tab, or
 * nothing for another key or one that changes nothing: the arrows, PgDn
 * and PgUp move the selection, Home and End in the list go to the first
 * and the last entry, a letter in the list (`letter`) goes to the first
 * entry and the list's top, and the selected entry is written into the
 * field.
 *
 * Measured in Windows 95 Paint: PgDn and PgUp move the selection by 16
 * rows and scroll the list no further than needed; with nothing selected
 * they start from the first row, which has the focus (PgDn selects the
 * 17th); Home and End in the list select the first and the last entry,
 * in the field they only move its caret; Up and Down move the selection
 * by a row, and the first Down with nothing selected selects the first
 * row, in the field and in the list, and so do Up and PgUp. A letter
 * typed in the list does not go into the field and does not search: it
 * selects the first entry with the list at its top (4 of 4); with the
 * first entry selected it changes nothing, and neither does Home, which
 * leaves the list where it was scrolled to.
 */
export function getIndexStateForKey(
  rows: readonly IndexRow[],
  state: IndexState,
  key: string,
  inList = false,
  letter = false,
): IndexState | undefined {
  if (rows.length === 0) {
    return undefined;
  }
  if (letter) {
    // Row 0 selected also brings the list to its top.
    return inList && state.selected !== 0
      ? selectIndexRow(rows, state, 0)
      : undefined;
  }
  const last = rows.length - 1;
  const from = Math.max(state.selected, 0);
  const steps: Partial<Record<string, number>> = {
    ArrowDown: state.selected < 0 ? 0 : from + 1,
    ArrowUp: from - 1,
    PageDown: from + INDEX_PAGE,
    PageUp: from - INDEX_PAGE,
    ...(inList ? { Home: 0, End: last } : {}),
  };
  const step = steps[key];
  if (step === undefined) {
    return undefined;
  }
  const row = Math.min(Math.max(step, 0), last);
  return row === state.selected ? undefined : selectIndexRow(rows, state, row);
}

/**
 * Returns the Index tab with the given row selected and written into the
 * field, the list scrolled no further than needed to show it.
 */
export function selectIndexRow(
  rows: readonly IndexRow[],
  state: IndexState,
  selected: number,
): IndexState {
  let top = state.top;
  if (selected < top) {
    top = selected;
  } else if (selected >= top + INDEX_ROWS) {
    top = selected - INDEX_ROWS + 1;
  }
  return { text: getIndexRowText(rows[selected]), selected, top };
}

/**
 * What Display does on the Index tab: nothing, show one topic, list the
 * topics of the keyword in Topics Found, or say that the typed word is not
 * in the index.
 */
export type IndexDisplay =
  | { kind: 'none' }
  | { kind: 'topic'; topic: string }
  | { kind: 'choose'; topics: readonly string[] }
  | { kind: 'not-found' };

/**
 * Returns what Display does for the text of the field and the selected
 * entry.
 *
 * Measured in Windows 95 Paint: a keyword of one topic shows it at once
 * and Help Topics closes; a keyword of several topics opens Topics Found;
 * an entry with second-level entries only opens Topics Found with the
 * topics of all of them; a typed text that is no entry and begins none
 * brings a message that the word is not in the index (three readings); an
 * empty field does nothing; a text that only begins the selected entry
 * acts on that entry. Measured in Windows' own help, which the same
 * program shows: an entry with a single second-level entry shows that
 * entry's topic at once and Help Topics closes, without Topics Found (2
 * of 2, two entries), as here for an entry whose second-level entries
 * have one topic between them. Not measured: several second-level
 * entries that share their only topic.
 */
export function getIndexDisplay(
  rows: readonly IndexRow[],
  { text, selected }: Pick<IndexState, 'text' | 'selected'>,
): IndexDisplay {
  const wanted = text.trim().toLocaleLowerCase();
  if (!wanted) {
    return { kind: 'none' };
  }
  const chosen = rows[selected];
  const begun =
    chosen && getIndexRowText(chosen).toLocaleLowerCase().startsWith(wanted)
      ? chosen
      : undefined;
  const row =
    rows.find(
      (candidate) => getIndexRowText(candidate).toLocaleLowerCase() === wanted,
    ) ?? begun;
  if (!row) {
    return { kind: 'not-found' };
  }
  const topics = getRowTopics(rows, row);
  if (topics.length === 0) {
    return { kind: 'none' };
  }
  return topics.length === 1
    ? { kind: 'topic', topic: topics[0] }
    : { kind: 'choose', topics };
}

/**
 * Returns the topics of a row: its own, or, for an entry with second-level
 * entries only, those of all its second-level entries, each once.
 */
function getRowTopics(rows: readonly IndexRow[], row: IndexRow): string[] {
  if (row.topics.length > 0 || row.subentry !== undefined) {
    return [...row.topics];
  }
  const topics = new Set<string>();
  for (const candidate of rows.slice(rows.indexOf(row) + 1)) {
    if (candidate.subentry === undefined) {
      break;
    }
    candidate.topics.forEach((topic) => topics.add(topic));
  }
  return [...topics];
}

/**
 * Returns the Index tab as it shows when it is chosen again after another
 * tab: its text kept, nothing selected, the list at its top.
 *
 * Measured in Windows 95 Paint (one reading): so after the Find tab.
 */
export function leaveIndexRows(state: IndexState): IndexState {
  return { text: state.text, selected: -1, top: 0 };
}
