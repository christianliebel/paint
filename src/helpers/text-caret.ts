import { getCaretPlace, type TextLine } from './text-lines';

/**
 * Where the caret stands in a text: before the character at the given
 * index. At the end of a line that is broken because the next word no
 * longer fits, that place is also the beginning of the next line. The caret
 * shows at the end of the first of the two if it has been put there by End,
 * by Up or Down or by the mouse, and at the beginning of the second one
 * otherwise, see getCaretPlace().
 */
export interface Caret {
  index: number;
  atLineEnd?: boolean;
}

/**
 * The ways a key moves the caret.
 */
export type CaretMove =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'lineStart'
  | 'lineEnd'
  | 'wordLeft'
  | 'wordRight'
  | 'textStart'
  | 'textEnd';

/**
 * Measures how wide a part of a line is, in pixels.
 */
export type Measure = (part: string) => number;

/**
 * Returns the line in which the given caret shows, see Caret.
 */
export function getCaretLine(lines: TextLine[], caret: Caret): number {
  const { line } = getCaretPlace(lines, caret.index);
  const previous = lines[line - 1];
  const isBrokenBefore =
    previous && previous.start + previous.text.length === lines[line].start;
  return caret.atLineEnd && isBrokenBefore && lines[line].start === caret.index
    ? line - 1
    : line;
}

/**
 * Returns how far the caret before the character with the given place in a
 * line stands from the first column of the box: one pixel into the box and
 * after the characters before it.
 */
export function getCaretColumn(
  line: TextLine,
  index: number,
  measure: Measure,
): number {
  return 1 + Math.round(measure(line.text.slice(0, index - line.start)));
}

/**
 * Returns the caret that stands at the end of the given line.
 */
function getLineEnd(lines: TextLine[], line: number): Caret {
  const { start, text } = lines[line];
  const index = start + text.length;
  return { index, atLineEnd: lines[line + 1]?.start === index };
}

/**
 * Returns where the caret goes in the given line for a key that moves it up
 * or down from the given column: before the character whose cell holds that
 * column, or at the end of the line if none does.
 *
 * Measured in Windows 95 Paint with Arial 12, line 2 "four five" below line
 * 1 "one two three seven": Up from the end of line 2 (column 60) went to
 * column 57 before the space after "two", whose cell covers 57 to 61,
 * although column 62 would have been nearer; Up from column 35 went to 33,
 * before the "t" of "two", which covers 33 to 36; Down from the end of
 * line 1 went to the end of line 2.
 */
function getCaretInCell(
  lines: TextLine[],
  line: number,
  column: number,
  measure: Measure,
): Caret {
  const { start, text } = lines[line];
  for (let index = start; index < start + text.length;) {
    const next = getCharacterEnd(lines[line], index);
    if (column < getCaretColumn(lines[line], next, measure)) {
      return { index };
    }
    index = next;
  }
  return getLineEnd(lines, line);
}

/**
 * Returns whether a character separates words.
 */
function isSpace(character: string | undefined): boolean {
  return character === ' ' || character === '\t';
}

/**
 * Returns whether Ctrl+Left and Ctrl+Right stop before the character at
 * the given place inside the text: at the beginning of a word and at the
 * end of a line that ends with a line break. Measured in Windows 95 Paint
 * (2 of 2): a tab separates words for Ctrl+Left like a space.
 */
function isWordStop(text: string, index: number): boolean {
  const character = text[index];
  const previous = text[index - 1];
  return (
    character === '\n' ||
    (!isSpace(character) && (isSpace(previous) || previous === '\n'))
  );
}

/**
 * Returns where the character of a line that begins at the given place of
 * the text ends: a character of two surrogates takes two places, and the
 * caret never stands between them. A whole character is one code point
 * here: a flag of two code points or a letter with a combining mark can
 * still be split, characters that Windows 95 does not know.
 */
function getCharacterEnd({ start, text }: TextLine, index: number): number {
  return index + ((text.codePointAt(index - start) ?? 0) > 0xffff ? 2 : 1);
}

/**
 * Returns the place one character before or after the given one: a
 * character of two surrogates takes two places.
 */
function getNextIndex(text: string, index: number, step: 1 | -1): number {
  const character = step > 0 ? index : index - 2;
  const length = (text.codePointAt(character) ?? 0) > 0xffff ? 2 : 1;
  return Math.max(0, Math.min(text.length, index + step * length));
}

/**
 * Returns where a key moves the caret in a text with the given lines.
 *
 * Measured in Windows 95 Paint with Arial 12, line 1 "one two three seven"
 * and line 2 "four five", both ended by a line break:
 * - Left and Right move by one character, Home and End to the beginning and
 *   the end of the line, Ctrl+Home and Ctrl+End to those of the text.
 * - Up and Down go to the other line, see getCaretInCell(). Up on the first
 *   line and Down on the last one change nothing.
 * - Ctrl+Right went from the beginning of line 1 to "two", "three",
 *   "seven", the END of line 1 and then the beginning of line 2; Ctrl+Left
 *   from the end of line 2 to "five", "four" and the end of line 1. At the
 *   beginning of the text it changes nothing.
 *
 * And in a box 60 pixels wide with Abadi MT Condensed Light 8, line 1
 * "aaa bbb ccc " broken before line 2 "ddd eee": End
 * on line 1 put the caret at the end of line 1 (column 49, after the space),
 * and Home then at the beginning of line 1; Left from there went before the
 * space (46), and Right from there to the beginning of line 2 (1).
 */
export function moveCaret(
  text: string,
  lines: TextLine[],
  caret: Caret,
  move: CaretMove,
  measure: Measure,
): Caret {
  const line = getCaretLine(lines, caret);
  switch (move) {
    case 'left':
      return { index: getNextIndex(text, caret.index, -1) };
    case 'right':
      return { index: getNextIndex(text, caret.index, 1) };
    case 'lineStart':
      return { index: lines[line].start };
    case 'lineEnd':
      return getLineEnd(lines, line);
    case 'textStart':
      return { index: 0 };
    case 'textEnd':
      return { index: text.length };
    case 'wordLeft':
    case 'wordRight':
      return { index: getWordStop(text, caret.index, move === 'wordRight') };
    default: {
      const target = line + (move === 'down' ? 1 : -1);
      if (target < 0 || target >= lines.length) {
        return caret;
      }
      const column = getCaretColumn(lines[line], caret.index, measure);
      return getCaretInCell(lines, target, column, measure);
    }
  }
}

/**
 * Returns the next place before or after the given one at which Ctrl+Left
 * or Ctrl+Right stops, see isWordStop().
 */
function getWordStop(text: string, index: number, forward: boolean): number {
  let next = index;
  do {
    next += forward ? 1 : -1;
  } while (next > 0 && next < text.length && !isWordStop(text, next));
  return Math.max(0, Math.min(text.length, next));
}

/**
 * Returns where a click into the box puts the caret, given the place of the
 * click from the box's upper left pixel: in the line under it, or in the
 * last line below the last one, at the place between two characters that
 * is nearest to it, or at the end of the line right of its text.
 *
 * Measured in Windows 95 Paint with Arial 12: in the "o" of "two", whose
 * cell covers columns 48 to 56, clicks at 50, 51 and 52 put the caret
 * before it, at 48, and clicks at 53, 54 and 55 after it, at 57. A click
 * right of a line went to the end of that line, and a click below the last
 * line to the place in the last line below it. Right of a line that is
 * broken because the next word no longer fits, the caret stood at the end
 * of that line, not at the beginning of the next one.
 */
export function getCaretAtPoint(
  lines: TextLine[],
  x: number,
  y: number,
  pitch: number,
  measure: Measure,
): Caret {
  const line = Math.max(0, Math.min(lines.length - 1, Math.floor(y / pitch)));
  const { start, text } = lines[line];
  let best = start;
  let distance = Infinity;
  for (
    let index = start;
    index <= start + text.length;
    index = getCharacterEnd(lines[line], index)
  ) {
    const away = Math.abs(getCaretColumn(lines[line], index, measure) - x);
    if (away < distance) {
      best = index;
      distance = away;
    }
  }
  return best === start + text.length
    ? getLineEnd(lines, line)
    : { index: best };
}

/**
 * Returns the character under a place of the given line, or the end of the
 * line right of its text.
 */
function getCharacterAt(line: TextLine, x: number, measure: Measure): number {
  const { start, text } = line;
  for (let index = start; index < start + text.length;) {
    const next = getCharacterEnd(line, index);
    if (x < getCaretColumn(line, next, measure)) {
      return index;
    }
    index = next;
  }
  return start + text.length;
}

/**
 * Returns what a double click selects, given the place of the click from
 * the box's upper left pixel: the word under it with the spaces after it,
 * or, on a space, the word before it with that space.
 *
 * Measured in Windows 95 Paint with Arial 12 in "one two three seven": on
 * "three" "three " was selected, on "one" "one ", on the space after "two"
 * "two "; on "five" at the end of its line "five".
 */
export function getWordAtPoint(
  text: string,
  lines: TextLine[],
  x: number,
  y: number,
  pitch: number,
  measure: Measure,
): { start: number; end: number } {
  const line = Math.max(0, Math.min(lines.length - 1, Math.floor(y / pitch)));
  const index = getCharacterAt(lines[line], x, measure);
  const isWord = (i: number): boolean =>
    i >= 0 && i < text.length && !isSpace(text[i]) && text[i] !== '\n';

  let start = Math.min(index, text.length);
  if (!isWord(start)) {
    // On a space, or right of the text of the line: the word before it.
    while (start > lines[line].start && isSpace(text[start - 1])) {
      start--;
    }
  }
  while (start > 0 && isWord(start - 1)) {
    start--;
  }
  let end = start;
  while (isWord(end)) {
    end++;
  }
  while (end < text.length && isSpace(text[end])) {
    end++;
  }
  return { start, end };
}

/**
 * A part of a line that shows as selected: from the column of the caret
 * before its first character to the one after its last, over the whole
 * height of the line.
 */
export interface SelectionRun {
  line: number;
  left: number;
  right: number;
}

/**
 * Returns the parts of the lines that show as selected for a selection
 * from the given start to the given end.
 *
 * Measured in Windows 95 Paint with Arial 12: Shift+Right three times from
 * the beginning of "one" showed navy from column 1 to 27, the caret then
 * stood at 28, over all 19 rows of the line. Over two lines the first one
 * was navy from the selection's start to the END OF ITS TEXT, not to the
 * box's right side, and the second one from column 1 to the caret; nothing
 * showed for the line break itself.
 */
export function getSelectionRuns(
  lines: TextLine[],
  start: number,
  end: number,
  measure: Measure,
): SelectionRun[] {
  const runs: SelectionRun[] = [];
  lines.forEach((line, index) => {
    const from = Math.max(start, line.start);
    const to = Math.min(end, line.start + line.text.length);
    if (to > from) {
      runs.push({
        line: index,
        left: getCaretColumn(line, from, measure),
        right: getCaretColumn(line, to, measure),
      });
    }
  });
  return runs;
}
