/**
 * What the text of the size field of the Fonts window asks for: a size in
 * points and the text that the field shows for it in the next box, or
 * nothing that is a size.
 */
export type FontSizeEntry = { size: number; shown: string } | { invalid: true };

/**
 * Returns what the text typed into the size field asks for when the field
 * loses the focus.
 *
 * Measured in Windows 95 Paint: the text is read as a number from its start,
 * after spaces, as far as it has digits: "12a" gave 12, " 24" gave 24,
 * "12.9" gave 12, and sizes that are not in the list are taken as well (1,
 * 13, 15, 100, 1000; "99999999999999999999999" brought no message, and the
 * text no longer showed). A size below 1 gave the text of a size of 1
 * ("-5"). A text that gives 0 ("0", "abc", "a12") makes Paint say "The
 * font size must be a numeric value." and keep the size. So does a plus
 * sign ("+12" and Tab, 2 of 2): it is not read as a sign. So does an
 * emptied field (2 of 2 each: the Pencil chosen, Tab, a click into the
 * box; after Enter, a later click on the picture 2 of 2 and into the box
 * 1 of 1); an older single reading had found no message after Enter and a
 * click. Read once each with Tab: "12+", " 12", "12.5" and "012" gave 12
 * at once; "-12" gave no message and a text of 7 by 9 pixels where size 8
 * gave 6 by 8. The same four with Enter and then a click into the box (2
 * of 2 each): no message, Enter left the text at the size before, the
 * click gave 12, and "-12" a text 9 pixels high.
 *
 * Measured in Windows 95 Paint with Esc, which takes the size as well (3
 * of 3 each): the next box shows "12" in the field for "12+" and for
 * " 12", "5000" for "5000", and "-12" for "-12": the field shows the number
 * read, with its sign. Its letters were smaller than at 12 and one row
 * taller than at 8 ("H" 5 by 9 pixels in Abadi MT Condensed Light, where 8
 * gave 5 by 8 and 12 gave 7 by 12), which is not explained: here a size
 * below 1 is drawn at a size of 1, and the field shows the text read.
 * Not measured: what the next box shows for other sizes below 1, such as
 * "-5", which shows "-5" here.
 *
 * For the page: a size is at most the largest whole number the page counts
 * exactly, so that it is never written with an exponent.
 */
export function readFontSize(text: string): FontSizeEntry {
  const match = /^\s*(-?)(\d+)/.exec(text);
  const value = match ? Number(match[2]) : 0;
  if (value === 0) {
    return { invalid: true };
  }

  const size = Math.min(value, Number.MAX_SAFE_INTEGER);
  return match?.[1] === '-'
    ? { size: 1, shown: `-${size}` }
    : { size, shown: String(size) };
}
