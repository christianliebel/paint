/**
 * Returns the row a key moves to in a list box of the help, or nothing for
 * another key: the arrows move a row, PgDn and PgUp the given page, Home
 * and End go to the first and the last row, and the row stops at the ends.
 * With no row yet, the list starts from its first one.
 */
export function getListKeyRow(
  key: string,
  row: number,
  count: number,
  page: number,
): number | undefined {
  if (count === 0) {
    return undefined;
  }
  const from = Math.max(row, 0);
  const last = count - 1;
  const rows: Partial<Record<string, number>> = {
    ArrowDown: from + 1,
    ArrowUp: from - 1,
    PageDown: from + page,
    PageUp: from - page,
    Home: 0,
    End: last,
  };
  const next = rows[key];
  return next === undefined ? undefined : Math.min(Math.max(next, 0), last);
}

/**
 * Returns the first row a list box shows so that the given row shows,
 * scrolling no further than needed.
 */
export function keepRowInView(
  top: number,
  row: number,
  visible: number,
): number {
  return Math.min(Math.max(top, row - visible + 1), row);
}

/**
 * Returns the first row Topics Found shows after a key chose the given
 * row, or nothing where the key leaves everything as it was: a key that
 * keeps the selection where it is does not scroll the list either; else
 * the list scrolls no further than needed, see keepRowInView(). Not for
 * letters, which Topics Found scrolls into view with keepRowInView() in
 * any case (the reading is named below).
 *
 * Measured in Windows' own help, which the same program shows, with the
 * selected topic scrolled out of view by the scroll bar: Home with the
 * first topic selected (3 readings), End with the last one, Up with the
 * first one, Down with the last one, PgDn with the last one and PgUp with
 * the first one (2 each) changed nothing on the screen; PgDn and PgUp
 * moved nine topics from the selected one and the list scrolled no
 * further than needed, not at all where the new topic showed (2 of 2
 * each); a letter scrolled the topic it selected into view as far as
 * needed, also where that was the topic already selected (2 of 2 each).
 */
export function getTopAfterKey(
  top: number,
  selected: number,
  row: number,
  visible: number,
): number | undefined {
  return row === selected ? undefined : keepRowInView(top, row, visible);
}

/**
 * How long, in milliseconds, a list box joins letters typed one after the
 * other into one search.
 *
 * Measured in Windows 95 Paint, in Topics Found: a letter 0.7 and about
 * a second after another was still joined to it, two and 2.5 seconds
 * after it began a search of its own. The readings only bound the time
 * between those; one and a half seconds here.
 */
export const TYPED_SEARCH_PAUSE = 1500;

/**
 * How long, in milliseconds, the tree view of Help Topics' Contents tab
 * joins letters typed one after the other into one search.
 *
 * Measured in Windows 95 Paint's help: two letters about 0.95 seconds
 * apart were joined, 1.05 seconds apart they were not. Measured in the
 * same help program showing Windows' own help, with the gaps timed to
 * about 2 milliseconds: 0.8 to 1 second apart they were joined (3 of 3),
 * 1.005 seconds and more apart they were not (single readings above 1.05
 * seconds). The program is the same, so its limit is taken over.
 */
export const TREE_TYPED_SEARCH_PAUSE = 1000;

/**
 * The letters a list box searches for, and when the last one was typed.
 */
export interface TypedSearch {
  text: string;
  time: number;
}

/**
 * Returns the search after a letter typed at the given time: joined to the
 * search before if that was at most the given pause ago (that of Topics
 * Found, see TYPED_SEARCH_PAUSE, unless another is given), else a new one.
 */
export function addTypedLetter(
  search: TypedSearch | undefined,
  letter: string,
  time: number,
  pause = TYPED_SEARCH_PAUSE,
): TypedSearch {
  const joined = search && time - search.time <= pause;
  return { text: (joined ? search.text : '') + letter.toLowerCase(), time };
}

/**
 * Returns the row a typed search selects in Topics Found's list, or
 * nothing if no row begins with the letters: a letter of a new search,
 * and different letters typed together, select the first row from the top
 * that begins with them; the same letter typed again selects the next row
 * after the selected one beginning with it, wrapping to the top.
 *
 * Measured in Windows 95 Paint, in Topics Found: a letter after a pause
 * selects the first topic beginning with it, also when the selected one
 * begins with it and an earlier one does too ("e" from the second topic
 * beginning with e to the first); two letters typed together are searched from the top;
 * c, c, c about a second apart selected the first, second and third topic
 * beginning with c, and s, s, s 0.7 s apart went on from the selected
 * topic; a letter or text that no topic begins with changes nothing.
 */
export function findTypedRow(
  rows: readonly string[],
  selected: number,
  text: string,
): number | undefined {
  const letter = text.charAt(0);
  const repeated =
    text.length > 1 && [...text].every((typed) => typed === letter);
  const wanted = repeated ? letter : text;
  const start = repeated ? selected + 1 : 0;
  for (let offset = 0; offset < rows.length; offset++) {
    const row = (start + offset) % rows.length;
    if (rows[row].toLowerCase().startsWith(wanted)) {
      return row;
    }
  }
  return undefined;
}
