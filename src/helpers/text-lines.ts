/**
 * A line of a text as it shows in its box.
 */
export interface TextLine {
  /**
   * Where the line begins in the text.
   */
  start: number;

  /**
   * The characters of the line, without the break at its end.
   */
  text: string;
}

/**
 * Returns the lines of a text in a box whose lines may be the given number
 * of pixels wide, given how wide a part of a line is.
 *
 * Measured in Windows 95 Paint: a line takes characters as long as they are
 * at most as wide as the box less two pixels. A word that no longer fits
 * moves to the next line as a whole, and a word longer than a line breaks
 * between characters, so every line takes at least one character, however
 * narrow the box is. Spaces are not dropped at a break. The first space
 * after a word stays with the word, also when it no longer fits: ten "l" of
 * two pixels filled a line of 20 pixels, a space after them did not begin a
 * new line, and the word after it began the next line. A further space that
 * no longer fits begins the next line ("aaa bbb ccc" and four spaces filled
 * a line, the fifth space began the next one). Every Enter begins a line,
 * also an empty one.
 */
export function breakTextLines(
  text: string,
  width: number,
  measure: (part: string) => number,
): TextLine[] {
  const lines: TextLine[] = [];
  let start = 0;
  for (const paragraph of text.split('\n')) {
    for (const line of breakParagraph(paragraph, width, measure)) {
      lines.push({ start: start + line.start, text: line.text });
    }
    start += paragraph.length + 1;
  }
  return lines;
}

/**
 * Returns the lines of a text without line breaks, see breakTextLines().
 */
function breakParagraph(
  paragraph: string,
  width: number,
  measure: (part: string) => number,
): TextLine[] {
  const lines: TextLine[] = [];
  let start = 0;
  while (start < paragraph.length && measure(paragraph.slice(start)) > width) {
    const end = getBreak(
      paragraph,
      start,
      getFittingEnd(paragraph, start, width, measure),
    );
    lines.push({ start, text: paragraph.slice(start, end) });
    start = end;
  }
  // A character that stood alone in its line may have been the last one.
  if (start < paragraph.length || lines.length === 0) {
    lines.push({ start, text: paragraph.slice(start) });
  }
  return lines;
}

/**
 * Returns where the characters end that fit into a line from the given
 * start on, at least one character.
 */
function getFittingEnd(
  paragraph: string,
  start: number,
  width: number,
  measure: (part: string) => number,
): number {
  let end = getNextCharacter(paragraph, start);
  for (
    let next = getNextCharacter(paragraph, end);
    next <= paragraph.length && measure(paragraph.slice(start, next)) <= width;
    next = getNextCharacter(paragraph, next)
  ) {
    end = next;
  }
  return end;
}

/**
 * Returns where a line that begins at the given start breaks if the
 * character at the given end no longer fits: after it, if it is the first
 * space after a word, before it, if it is a further space, and else before
 * the word it belongs to, unless that word begins the line.
 */
function getBreak(paragraph: string, start: number, end: number): number {
  if (paragraph[end] === ' ') {
    return paragraph[end - 1] === ' ' ? end : end + 1;
  }

  const wordStart = paragraph.lastIndexOf(' ', end - 1) + 1;
  return wordStart > start ? wordStart : end;
}

/**
 * Returns where the character after the one at the given place begins: a
 * character that takes a pair of surrogates takes two places of the text.
 */
function getNextCharacter(text: string, index: number): number {
  const code = text.codePointAt(index) ?? 0;
  return index + (code > 0xffff ? 2 : 1);
}

/**
 * Returns the line in which the caret stands at the given place of the text,
 * and how many characters of that line lie before it. At the end of a line
 * that is broken because the next word or character no longer fits, the
 * caret stands at the beginning of the next line, where the next character
 * goes; at the end of a line that ends with a line break or with the text,
 * it stands after its last character.
 *
 * Measured in Windows 95 Paint: after a space that no longer fitted at the
 * end of a line, the caret showed at the beginning of the next line, after
 * that space, and after Enter at the end of the text it showed alone on the
 * new line.
 */
export function getCaretPlace(
  lines: TextLine[],
  index: number,
): { line: number; column: number } {
  let line = 0;
  while (line + 1 < lines.length && lines[line + 1].start <= index) {
    line++;
  }
  return { line, column: index - lines[line].start };
}

/**
 * Returns the text of a field after an input that inserts text at its
 * selection, or undefined if the input does something else or does not tell
 * what it inserts, as while a character is being composed.
 */
export function getTextAfterInput(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  { inputType, data }: Pick<InputEvent, 'inputType' | 'data'>,
): string | undefined {
  const isLineBreak =
    inputType === 'insertLineBreak' || inputType === 'insertParagraph';
  const inserted = isLineBreak ? '\n' : data;
  const isKnown =
    inputType.startsWith('insert') && inputType !== 'insertCompositionText';
  if (!isKnown || inserted === null) {
    return undefined;
  }

  // The field keeps every kind of line break as a line feed.
  const lines = inserted.split(/\r\n?/).join('\n');
  return value.slice(0, selectionStart) + lines + value.slice(selectionEnd);
}

/**
 * Returns whether a line of a text shows in a box whose lines may be the
 * given number of pixels wide: a line whose first character is wider than
 * that does not. Such a line holds nothing but that character, and the
 * space after it at most.
 *
 * Measured in Windows 95 Paint: in a box that was cut to four pixels at the
 * edge of what the window shows, every letter took a line of its own, and
 * none of them showed or was drawn.
 */
export function showsTextLine(
  text: string,
  width: number,
  measure: (part: string) => number,
): boolean {
  const [first = ''] = Array.from(text);
  return measure(first) <= width;
}

/**
 * Returns how far the caret stands from the first column of a box of the
 * given width, given how wide the text of its line before it is: one pixel
 * into the box and after that text, but never further right than the last
 * two columns before the last one of the box.
 *
 * Measured in Windows 95 Paint in a box of 22 pixels: after text of 18
 * pixels the caret took the columns 19 and 20, and so it did after text of
 * 20 pixels and after a space that no longer fitted behind it.
 */
export function getCaretOffset(textWidth: number, boxWidth: number): number {
  return Math.max(1, Math.min(1 + Math.round(textWidth), boxWidth - 3));
}
