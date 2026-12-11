/**
 * A change of a text: the characters from the given start on that were
 * removed and those that were put in their place.
 */
export interface TextChange {
  start: number;
  removed: string;
  inserted: string;
}

/**
 * What Undo in an open box for a text takes back: the last change, and
 * whether a deletion right before or after it is added to it.
 */
export interface TextUndo extends TextChange {
  canJoin: boolean;
}

/**
 * Returns the change that turned one text into another, given where the
 * selection began before it: what lies between the parts that both texts
 * share at their start and at their end, the start no further than the
 * selection's.
 */
export function getTextChange(
  before: string,
  after: string,
  selectionStart: number,
): TextChange {
  let start = 0;
  const shortest = Math.min(before.length, after.length);
  while (
    start < shortest &&
    start < selectionStart &&
    before[start] === after[start]
  ) {
    start++;
  }
  let end = 0;
  while (
    end < shortest - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end++;
  }
  return {
    start,
    removed: before.slice(start, before.length - end),
    inserted: after.slice(start, after.length - end),
  };
}

/**
 * Returns what Undo takes back after the given change, given what it would
 * have taken back before it.
 *
 * Measured in Windows 95 Paint: Undo takes back only the last character
 * typed, also when the characters came fast ("hello" -> "hell"), a whole
 * paste, a deleted selection, and both characters of two Backspaces, as
 * well as a Del and a Backspace after it. So deletions that follow each
 * other at the same place are one change. And in `part-e/f2-undo`, caret
 * in "abcdef": three Del, Backspace and Del, Del and Backspace, two
 * Backspaces and Del, two Del and Backspace each came back at once,
 * selected.
 */
export function addTextChange(
  undo: TextUndo | undefined,
  change: TextChange,
): TextUndo {
  const isDeletion = !change.inserted && !!change.removed;
  if (undo?.canJoin && !undo.inserted && isDeletion) {
    // A Backspace before what was deleted, or a Del at the same place.
    if (change.start + change.removed.length === undo.start) {
      return {
        ...change,
        removed: change.removed + undo.removed,
        canJoin: true,
      };
    }
    if (change.start === undo.start) {
      return {
        ...change,
        removed: undo.removed + change.removed,
        canJoin: true,
      };
    }
  }
  return { ...change, canJoin: true };
}

/**
 * Returns the text after Undo, what shows as selected then, and what the
 * next Undo takes back.
 *
 * Measured in Windows 95 Paint: there is one level of Undo that goes back
 * and forth. "hello" typed: Undo gives "hell", Undo again "hello" with the
 * "o" selected, and so on. A deleted selection comes back selected, a
 * pasted text goes, and comes back selected.
 */
export function undoTextChange(
  text: string,
  { start, removed, inserted }: TextUndo,
): {
  text: string;
  selectionStart: number;
  selectionEnd: number;
  undo: TextUndo;
} {
  return {
    text: text.slice(0, start) + removed + text.slice(start + inserted.length),
    selectionStart: start,
    selectionEnd: start + removed.length,
    undo: { start, removed: inserted, inserted: removed, canJoin: false },
  };
}
