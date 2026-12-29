/**
 * What the text of the size field of the Fonts window asks for: a size in
 * points and the text that the field shows for it in the next box, or
 * nothing that is a size.
 */
export type FontSizeEntry = { size: number; shown: string } | { invalid: true };

/**
 * The plain sizes at which a size typed with a minus is drawn, by the
 * number typed.
 *
 * Measured in Windows 95 Paint, letters of Abadi MT Condensed Light in the
 * open box ("H" width by height in pixels, the line in rows; 2 of 2 each,
 * "-12" 3 of 3): "-9", "-10", "-12", "-13" and "-14" are pixel-equal to
 * 6, 7, 9, 10 and 11. "-11", "-16", "-20" and "-24" have the "H", the "g"
 * and the line of 8, 13, 18 and 22, but their "x" differs from it (19 to
 * 38 pixels); the text of "-16" drawn into the picture is pixel-equal to
 * that of 13, its "x" as well (the drawn text of the others was not
 * compared). Known difference: here their "x" in the box is that of the
 * plain size. "-16" stays "-16" in the field, and its bold is pixel-equal
 * to bold 13 (1 of 1).
 *
 * Read and equal to no plain size, drawn at 1 here: "-1" (a grey block of 2
 * by 2), "-4" (grey, 5 by 3), "-5" (grey, 3 by 3), "-8" (grey, of the
 * extent of 5), "-18" ("H" 8 by 14, a line of 23) and "-32" (14 by 27, a
 * line of 45). Not read: every other size with a minus, drawn at 1 here.
 * The readings fit no rule found: no factor and no table of plain sizes
 * gives all of them. Seen only as an observation, the line of "-9" to
 * "-20" is the number times 4/3, rounded, less 1 row; "-24" and "-32" do
 * not fit that.
 */
const NEGATIVE_SIZES: ReadonlyMap<number, number> = new Map([
  [9, 6],
  [10, 7],
  [11, 8],
  [12, 9],
  [13, 10],
  [14, 11],
  [16, 13],
  [20, 18],
  [24, 22],
]);

/**
 * Returns what the text typed into the size field asks for when the field
 * loses the focus.
 *
 * Measured in Windows 95 Paint: the text is read as a number from its start,
 * after spaces, as far as it has digits: "12a" gave 12, " 24" gave 24, "12.9"
 * gave 12, and sizes that are not in the list are taken as well (1, 13, 15,
 * 100, 1000; "99999999999999999999999" brought no message, and the text no
 * longer showed). An older reading took the text of "-5" for one of a size of
 * 1; the reading of its pixels below found a block that equals no plain size. A
 * text that gives 0 ("0", "abc", "a12") makes Paint say "The font size must be
 * a numeric value." and keep the size. So does a plus sign ("+12" and Tab, 2 of
 * 2): it is not read as a sign. So does an emptied field (2 of 2 each: the
 * Pencil chosen, Tab, a click into the box; after Enter, a later click on the
 * picture 2 of 2 and into the box 1 of 1); an older single reading had found no
 * message after Enter and a click. Read once each with Tab: "12+", " 12",
 * "12.5" and "012" gave 12 at once; "-12" gave no message and a text of 7 by 9
 * pixels where size 8 gave 6 by 8. The same four with Enter and then a click
 * into the box (2 of 2 each): no message, Enter left the text at the size
 * before, the click gave 12, and "-12" a text 9 pixels high.
 *
 * Measured in Windows 95 Paint with Esc, which takes the size as well (3
 * of 3 each): the next box shows "12" in the field for "12+" and for
 * " 12", "5000" for "5000", "-12" for "-12", " -12" and "-12abc", "-5"
 * for "-5" and "-5.5", and "-1" for "-1": the field shows the number read,
 * with its sign. "+12", "-0" and "-" alone bring the message. The letters
 * of a size typed with a minus were drawn as follows, and here they are
 * drawn at the plain size they matched, see NEGATIVE_SIZES.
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
  if (match?.[1] !== '-') {
    return { size, shown: String(size) };
  }
  return { size: NEGATIVE_SIZES.get(size) ?? 1, shown: `-${size}` };
}
