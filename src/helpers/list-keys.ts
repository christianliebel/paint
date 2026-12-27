/**
 * How many entries the open list of a field of the Fonts window shows at
 * once. Measured in Windows 95 Paint: five, for the fonts and the sizes.
 */
export const LIST_ROWS = 5;

/**
 * Returns which entry of a list is highlighted after a key, given the
 * entry highlighted before and how many entries the list has, or undefined
 * if the key does not move the highlight. The open lists take these keys,
 * and so does the font field while its list is closed.
 *
 * Measured in Windows 95 Paint in the list of sizes (8, 9, 10, 11, 12, 14,
 * ...): Down moves to the next entry and stays on the last one, Up moves to
 * the one before (28 to 26), PgDn moves four entries on, one less than the
 * list shows (8, 12, 20, 28), PgUp four back (28 to 20). In the list of
 * fonts, Home goes to the first entry, End to the last one, and Up moved
 * from the last entry to the one before it. (In the size list Home and End
 * belong to the field's caret, see the combo box.) With no entry, given as
 * -1, as for a size that is not in the list: from 13, Down, Up and PgUp went
 * to the first entry (8) and PgDn to the fifth (12); from 5 Down went to 8,
 * from 100 Up went to 8. Measured in Windows 95 Paint near the first entry
 * of the size list (2 of 2): Up and PgUp stop at the first entry.
 */
export function getEntryAfterKey(
  key: string,
  index: number,
  count: number,
): number | undefined {
  const page = LIST_ROWS - 1;
  const steps: Record<string, number> = {
    ArrowDown: index + 1,
    ArrowUp: index - 1,
    PageDown: Math.max(index, 0) + page,
    PageUp: index - page,
    Home: 0,
    End: count - 1,
  };
  if (!(key in steps) || count === 0) {
    return undefined;
  }

  return Math.min(Math.max(steps[key], 0), count - 1);
}

/**
 * Returns which entry of an open list a letter highlights: the next one
 * after the highlighted entry whose name begins with that letter, from the
 * list's start again after its end, or undefined if there is none.
 *
 * Measured in Windows 95 Paint in the list of fonts: "c" typed again and
 * again went from the first entry to Calisto MT, Century Gothic, Comic Sans
 * MS, Copperplate Gothic Bold, Copperplate Gothic Light, Courier, Courier
 * New and then to Calisto MT again; "t" went to Tahoma (Baltic), then to
 * Tahoma (Central European).
 */
export function getEntryByLetter(
  entries: readonly string[],
  index: number,
  letter: string,
): number | undefined {
  const wanted = letter.toLocaleLowerCase();
  for (let step = 1; step <= entries.length; step++) {
    const next = (index + step) % entries.length;
    if (entries[next].toLocaleLowerCase().startsWith(wanted)) {
      return next;
    }
  }

  return undefined;
}

/**
 * Returns the first entry an open list shows so that the highlighted entry
 * shows, given the first one it showed before: the list scrolls no further
 * than it has to.
 */
export function getFirstShownEntry(
  index: number,
  first: number,
  count: number,
): number {
  const last = Math.max(0, count - LIST_ROWS);
  if (index < first) {
    return index;
  }

  if (index >= first + LIST_ROWS) {
    return Math.min(index - LIST_ROWS + 1, last);
  }

  return Math.min(first, last);
}
