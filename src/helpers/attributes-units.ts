import type { Size } from '../models/size';
import { getLocalStorage } from './stored-canvas-size';

/**
 * The units the fields of Image > Attributes can show the size in.
 */
export type AttributesUnit = 'inches' | 'cm' | 'pels';

/**
 * A side of the picture: what a field of Image > Attributes is for.
 */
export type Side = keyof Size;

/**
 * How many pixels a hundred of each unit are, for the width and for the
 * height.
 *
 * Measured in Windows 95 Paint: an inch is 96 pixels. A centimetre is 37.9
 * pixels for the width but 38 pixels for the height (24 sizes, all of them as
 * by this rule): 379 pixels wide and 380 pixels high both show "10", 1024
 * pixels show 27.02 cm as the width and 26.95 cm as the height. The screen's
 * 96 dots per inch would give 37.795 pixels for both: that is not what
 * Windows 95 Paint shows, and the application shows the same as Windows 95
 * Paint. A file's own resolution does not count.
 */
const PIXELS_PER_HUNDRED: Record<AttributesUnit, Record<Side, number>> = {
  inches: { width: 9600, height: 9600 },
  cm: { width: 3790, height: 3800 },
  pels: { width: 100, height: 100 },
};

/**
 * Returns the text a field shows for a side of the given number of pixels.
 *
 * Measured in Windows 95 Paint: the size in the unit is rounded to two
 * decimals (300 pixels are 3.125 inches and show 3.13). The text is the whole
 * number, and if the hundredths are not 0, a "." and the hundredths as a
 * number WITHOUT a leading zero: 1.05 inches (101 pixels) show "1.5", 0.01
 * inches (1 pixel) "0.1", 2.08 inches (200 pixels) "2.8", 27.02 cm (1024
 * pixels wide) "27.2", while 1.10 shows "1.10", 2.50 "2.50" and 8.00 "8". So
 * "1.5" stands for 1.05 and "1.50" for 1.50.
 *
 * A negative number of pixels, from a typed "-5" or "-100" pels, is rounded
 * the same way but with the division cut toward zero, and the whole number
 * and the hundredths keep their own minus signs: -5 pixels showed "0.-4" in
 * Inches (-904 / 192 = -4.7, cut to -4) and "0.-12" in Cm, -100 pixels showed
 * "-1.-3" in Inches and "-2.-63" in Cm, and "-5" and "-100" in Pels. This
 * is Windows 95 Paint's own result, odd as it is, and the application shows
 * the same.
 */
export function formatSide(
  pixels: number,
  unit: AttributesUnit,
  side: Side,
): string {
  // Pels show the number of pixels as it is, also a negative one.
  if (unit === 'pels') {
    return `${pixels}`;
  }

  const perHundred = PIXELS_PER_HUNDRED[unit][side];
  // Hundredths of the unit, rounded half up, in whole numbers only; the
  // divisions cut toward zero, and the rest keeps the sign of the number.
  const hundredths = Math.trunc(
    (pixels * 20000 + perHundred) / (2 * perHundred),
  );
  const whole = Math.trunc(hundredths / 100);
  const fraction = hundredths % 100;
  // A whole number of -0 is written "0".
  return fraction === 0 ? `${whole}` : `${whole}.${fraction}`;
}

/**
 * Returns the number of pixels the text of a field stands for. A result
 * below 1 is no size.
 *
 * Measured in Windows 95 Paint: the text is read the way it is shown. The
 * whole number is read from the start of the text, after spaces and a sign,
 * as far as it has digits ("1.5a", "+1.5" and " 1.5" inches are 1.05, "1,5"
 * and "1e2" inches are 1, "50a" and "0050" pels are 50). The first two
 * characters after the first "." are read the same way as hundredths: "2.5"
 * inches is 2.05 (196 pixels), "1.50" is 1.50, "1.075" and "1.7" are 1.07,
 * "1.123" is 1.12, ".5" is 0.05, "1.a5" and "1." are 1, "1.5.7" is 1.05. A
 * minus sign before the "." counts for the whole number only: "-1" inches
 * gave the message about the size, "-0.5" gave 4 pixels (0.05 inches); one
 * after it counts for the hundredths: "1.-5" gave 91 pixels (0.95 inches).
 * Then the size is multiplied with the pixels of the unit and the fraction
 * is dropped, not rounded: 1.01 inches are 96 pixels (96.96), 1.33 cm are 50
 * pixels wide (50.41) and 50 high (50.54), 1.31 cm are 49 pixels high
 * (49.78), and 0.01 inches are 0 pixels, which brought the message. This is
 * Windows 95 Paint's own result, and the application reads the text the
 * same way.
 */
export function readSide(
  text: string,
  unit: AttributesUnit,
  side: Side,
): number {
  const point = text.indexOf('.');
  const fraction =
    point < 0 ? 0 : readLeadingNumber(text.slice(point + 1, point + 3));
  const hundredths = readLeadingNumber(text) * 100 + fraction;
  return Math.trunc((hundredths * PIXELS_PER_HUNDRED[unit][side]) / 10000);
}

/**
 * Returns the whole number at the start of a text, after spaces and a sign,
 * as far as it has digits, or 0 if it has none.
 */
function readLeadingNumber(text: string): number {
  const match = /^[ \t\n\v\f\r]*([+-]?)(\d*)/.exec(text);
  const digits = match?.[2] ?? '';
  const value = Number(digits || '0');
  return match?.[1] === '-' ? -value : value;
}

/**
 * What the fields Width and Height of Image > Attributes hold.
 */
export interface SizeFields {
  /**
   * The unit the fields show the size in.
   */
  unit: AttributesUnit;
  /**
   * The size in pixels the dialog last read: the one the fields stand for
   * as long as no field was typed into, see readFields(), and the one a
   * unit change after the message about five characters shows, see
   * changeUnitUnread().
   */
  size: Size;
  /**
   * The texts of the fields.
   */
  width: string;
  height: string;
  /**
   * Whether a field was typed into since the dialog opened or the unit was
   * last changed.
   */
  edited: boolean;
}

/**
 * Returns the fields that show a size in pixels in a unit, as the dialog
 * opens.
 */
export function showSize(size: Size, unit: AttributesUnit): SizeFields {
  return {
    unit,
    size,
    width: formatSide(size.width, unit, 'width'),
    height: formatSide(size.height, unit, 'height'),
    edited: false,
  };
}

/**
 * Returns the fields after Default: they show the size of the screen in the
 * unit that is chosen.
 *
 * Measured in Windows 95 Paint: Default puts the size of the screen into the
 * fields in the unit that is chosen, and they stand for that size exactly as
 * long as no field was typed into: 800 by 600 pixels show "8.33" by "6.25"
 * inches, which would be 799 pixels wide if read from the text, but both OK
 * and Pels gave 800 by 600. Default does not undo the typing before it:
 * with "1" typed as the width first, Default showed "8.33" by "6.25" and OK
 * gave 799 by 600, read from the text. This is Windows 95 Paint's own
 * result.
 */
export function showDefaultSize(fields: SizeFields, screen: Size): SizeFields {
  return { ...showSize(screen, fields.unit), edited: fields.edited };
}

/**
 * Returns the fields after a text was typed into one of them.
 */
export function editField(
  fields: SizeFields,
  side: Side,
  text: string,
): SizeFields {
  return { ...fields, [side]: text, edited: true };
}

/**
 * Returns the size in pixels the fields stand for, the one OK gives the
 * picture.
 *
 * Measured in Windows 95 Paint: as long as no field was typed into, the
 * fields stand for the size they were filled with, exactly: 105 by 101 pixels
 * shown as "1.9" by "1.5" inches stayed 105 by 101 after OK, 1024 by 768
 * pixels shown as "27.2" by "20.21" cm stayed 1024 by 768 (20.21 cm would be
 * 767 pixels high). Once ONE field was typed into, BOTH are read from their
 * text: with the height retyped as "1.5", the "1.9" inches of the width gave
 * 104 pixels, not 105. This is Windows 95 Paint's own result.
 */
export function readFields(fields: SizeFields): Size {
  if (!fields.edited) {
    return fields.size;
  }
  return {
    width: readSide(fields.width, fields.unit, 'width'),
    height: readSide(fields.height, fields.unit, 'height'),
  };
}

/**
 * Returns the fields after another unit was chosen: they show the size they
 * stand for in that unit.
 *
 * Measured in Windows 95 Paint: the numbers in the fields are converted at
 * once, also typed ones that were not confirmed. Fields that were not typed
 * into stand for their size exactly: 381 by 382 and 105 by 106 pixels, shown
 * in Inches, then in Cm, showed 381 by 382 and 105 by 106 in Pels again.
 * Typed ones are read from their text first, both of them if one was typed
 * into, and then stand for that size: 1024 by 768 shown in Cm, the width
 * retyped as "10", gave 379 by 767 in Pels; 500 by 400 typed in Pels showed
 * "5.21" by "4.17" inches, "13.19" by "10.53" cm and then 500 by 400 in Pels
 * again (13.19 cm read from the text would be 499 pixels); "a" typed as the
 * width in Pels showed "0" in Inches and 0 in Pels. Choosing a unit is no
 * typing: 1024 by 768 typed in Pels, Cm chosen and OK kept 1024 by 768.
 *
 * The unit that is chosen, chosen again, changes nothing: with 105 by 101
 * pixels in Inches and the height retyped as "1.5", Alt+I, a click on
 * Inches and the arrow keys at Inches left "1.9" by "1.5", and OK then gave
 * 104 by 100, read from the text; "0050" typed in Pels stayed "0050" the
 * same way.
 */
export function changeUnit(
  fields: SizeFields,
  unit: AttributesUnit,
): SizeFields {
  return unit === fields.unit ? fields : showSize(readFields(fields), unit);
}

/**
 * Returns the fields after another unit was chosen while a field typed into
 * had more than five characters, once the message about it was closed:
 * they show the size the dialog last read in that unit, and the typed texts
 * are not read.
 *
 * Measured in Windows 95 Paint: on 1024 by 768 pixels, "000300" or "123456"
 * typed as the width, a unit change (a click on Inches, Alt+I, Alt+M, or I
 * alone from Pels) brought the message once and then showed "10.67" by "8"
 * in Inches and "27.2" by "20.21" in Cm; on 300 by 200, "3.13" by "2.8"; on
 * 500 by 400, "5.21" by "4.17", not the "3.13" that "000300" would give.
 * The size last read is the picture's as the dialog opens, then the one
 * Default shows and the one every unit change without the message read
 * from the fields: "500" typed and Alt+I showed "5.21" by "8", then
 * "000300" typed and Alt+M showed "13.19" by "20.21" (500 by 768); Default,
 * then "000300" and Alt+I showed "8.33" by "6.25" (800 by 600). A unit
 * change that brings the message leaves that size as it is. This is
 * Windows 95 Paint's own result.
 */
export function changeUnitUnread(
  fields: SizeFields,
  unit: AttributesUnit,
): SizeFields {
  return showSize(fields.size, unit);
}

/**
 * The most characters the text of a field may have.
 */
export const MAX_FIELD_LENGTH = 5;

/**
 * Returns the first field, Width before Height, whose text has more than
 * five characters, or nothing if both are short enough.
 *
 * Measured in Windows 95 Paint: OK with "000300" or "3.1250" as the width
 * brought "Please enter no more than 5 characters." and kept the dialog open
 * with Width focused and its text selected; with only the height too long,
 * Height had the focus; with both, Width. Five characters ("00300") were
 * taken. A text that was not typed counts the same: 4000 by 4000 pixels show
 * "105.54" by "105.26" cm, and OK brought the message.
 */
export function findTooLongField(fields: SizeFields): Side | undefined {
  return (['width', 'height'] as const).find(
    (side) => fields[side].length > MAX_FIELD_LENGTH,
  );
}

/**
 * Returns the first field that is too long, see findTooLongField(), where
 * a change to the given unit brings the message about five characters:
 * only for another unit, and only once a field was typed into since the
 * dialog opened, the unit was changed or OK was refused, see forgetTyping().
 *
 * Measured in Windows 95 Paint: after OK was refused for "000300", Inches
 * brought no message; "000300" typed again and Inches brought it.
 */
export function findTooLongForUnit(
  fields: SizeFields,
  unit: AttributesUnit,
): Side | undefined {
  return unit !== fields.unit && fields.edited
    ? findTooLongField(fields)
    : undefined;
}

/**
 * Returns how many times OK shows the message about more than five
 * characters, one after the other.
 *
 * Measured in Windows 95 Paint: twice whenever a field had been typed into
 * (each closed with a click on its OK, with Esc, Enter or the space bar),
 * once for the 4000 by 4000 pixels shown in Cm with nothing typed (one
 * reading), and once for every OK after one that was refused, see
 * forgetTyping(). This is Windows 95 Paint's own result.
 */
export function countTooLongMessages(fields: SizeFields): 1 | 2 {
  return fields.edited ? 2 : 1;
}

/**
 * Returns the fields after OK was refused for a text of more than five
 * characters: they keep their texts but no longer count as typed into.
 *
 * Measured in Windows 95 Paint: on 1024 by 768 pixels with "000300" typed
 * as the width, OK brought the message twice; OK again brought it once; and
 * Inches then brought no message and showed "10.67" by "8", the size of the
 * picture, not "3.13" from the text. So Enter, which closes a message when
 * it goes down, brings the message again with every further press that
 * reaches the dialog's OK. This is Windows 95 Paint's own result.
 */
export function forgetTyping(fields: SizeFields): SizeFields {
  return { ...fields, edited: false };
}

/**
 * The key under which the unit of Image > Attributes is remembered.
 */
export const ATTRIBUTES_UNIT_KEY = 'paint.attributesUnit';

/**
 * Returns the unit Image > Attributes was last left with by OK, or Pels if
 * none was remembered. A value that cannot be read counts as none.
 *
 * Measured in Windows 95 Paint: the unit is kept across a restart (Paint
 * writes it into the registry).
 */
export function getStoredAttributesUnit(
  storage: Storage | null = getLocalStorage(),
): AttributesUnit {
  try {
    const value = storage?.getItem(ATTRIBUTES_UNIT_KEY);
    if (value === 'inches' || value === 'cm' || value === 'pels') {
      return value;
    }
  } catch {
    // The storage is not available.
  }
  return 'pels';
}

/**
 * Remembers the unit Image > Attributes was left with by OK, so that the
 * next visit opens the dialog with it. Nothing happens if the storage is not
 * available.
 */
export function storeAttributesUnit(
  unit: AttributesUnit,
  storage: Storage | null = getLocalStorage(),
): void {
  try {
    storage?.setItem(ATTRIBUTES_UNIT_KEY, unit);
  } catch {
    // The storage is full or not allowed: the unit is not remembered.
  }
}
