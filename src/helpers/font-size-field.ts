/**
 * What the text of the size field of the Fonts window asks for: a size in
 * points, no change, or nothing that is a size.
 */
export type FontSizeEntry =
  { size: number } | { keep: true } | { invalid: true };

/**
 * Returns what the text typed into the size field asks for when the field
 * loses the focus.
 *
 * Measured in Windows 95 Paint: the text is read as a number from its start,
 * after spaces, as far as it has digits: "12a" gave 12, " 24" gave 24,
 * "12.9" gave 12, and sizes that are not in the list are taken as well (1,
 * 13, 15, 100, 1000; "99999999999999999999999" brought no message, and the
 * text no longer showed). A size below 1 gave the text of a size of 1
 * ("-5"). An empty field keeps the size. A text that gives 0 ("0", "abc",
 * "a12") makes Paint say "The font size must be a numeric value." and keep
 * the size. So does a plus sign ("+12" and Tab, 2 of 2): it is not read as
 * a sign.
 *
 * For the page: a size is at most the largest whole number the page counts
 * exactly, so that it is never written with an exponent.
 */
export function readFontSize(text: string): FontSizeEntry {
  if (text === '') {
    return { keep: true };
  }

  const match = /^\s*(-?)(\d+)/.exec(text);
  const value = match ? Number(match[2]) : 0;
  if (value === 0) {
    return { invalid: true };
  }

  const size = Math.min(value, Number.MAX_SAFE_INTEGER);
  return { size: match?.[1] === '-' ? 1 : size };
}
