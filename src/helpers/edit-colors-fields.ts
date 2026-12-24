import type { Rgb } from './color-to-rgb';
import { FIELD_LIMITS, hlsToRgb, rgbToHls, type Hls } from './hls';

/**
 * The six fields of Options > Edit Colors, in the order of Tab.
 */
export const FIELDS = ['h', 's', 'l', 'r', 'g', 'b'] as const;

export type Field = (typeof FIELDS)[number];

/**
 * The color of the expanded dialog: its red, green and blue parts, its hue,
 * saturation and luminosity, and the texts of the six fields.
 */
export interface ColorFields {
  rgb: Rgb;
  hls: Hls;
  texts: Record<Field, string>;
}

/**
 * Why typing into a field was refused: a character that is not a digit, or
 * a fourth character.
 */
export type FieldRefusal = 'not-a-digit' | 'too-long';

/**
 * What typing into a field did: the fields afterwards, and whether and why
 * the typing was refused.
 */
export interface FieldInput {
  fields: ColorFields;
  refused?: FieldRefusal;
}

/**
 * Returns where the caret or the highlight goes in a field whose typing
 * was refused, as the start and the end of the selection in its text of
 * the given length; nothing where the typing was taken.
 *
 * Measured in Windows 95 Paint: after a letter or a minus sign the field's
 * whole text was highlighted (Red 1 and a); after a fourth digit nothing
 * was (Red 1234 showed 123). Not measured: where the caret is after the
 * fourth digit; here at the end of the text.
 */
export function getRefusalSelection(
  refused: FieldRefusal | undefined,
  length: number,
): [number, number] | undefined {
  if (refused === 'not-a-digit') {
    return [0, length];
  }
  return refused === 'too-long' ? [length, length] : undefined;
}

function isHlsField(field: Field): field is keyof Hls {
  return field === 'h' || field === 's' || field === 'l';
}

function getTexts({ h, s, l }: Hls, { r, g, b }: Rgb): Record<Field, string> {
  return {
    h: `${h}`,
    s: `${s}`,
    l: `${l}`,
    r: `${r}`,
    g: `${g}`,
    b: `${b}`,
  };
}

/**
 * Returns the fields of a color given by its red, green and blue parts, as
 * a click on a cell shows them.
 *
 * Measured in Windows 95 Paint: a click on a cell puts its numbers into the
 * six fields, Hue, Sat and Lum by rgbToHls().
 */
export function getRgbFields(rgb: Rgb): ColorFields {
  const hls = rgbToHls(rgb);
  return { rgb, hls, texts: getTexts(hls, rgb) };
}

/**
 * Returns the fields of a color given by its hue, saturation and
 * luminosity, as the matrix and the luminosity bar set them.
 *
 * Measured in Windows 95 Paint: a click into the matrix at (300, 100) of
 * the screen with Lum 120 showed 84/204/120 and 19,236,40, the numbers of
 * the click and hlsToRgb() of them.
 */
export function getHlsFields(hls: Hls): ColorFields {
  const rgb = hlsToRgb(hls);
  return { rgb, hls, texts: getTexts(hls, rgb) };
}

/**
 * Returns what a field shows after its text changed by typing or pasting.
 *
 * Measured in Windows 95 Paint: only digits are taken: a letter or a minus
 * sign is refused (Red stayed 1); at most 3 characters (1234 typed into
 * Red gave 123), see getRefusalSelection(); a number above
 * the field's limit (see FIELD_LIMITS) is replaced by the limit at the
 * keystroke that makes it too large (25 and then 6 in Red gave 255 at once,
 * 24 and then 1 in Hue 239). The other fields follow at each keystroke
 * (Red 1, 12, 128 typed one digit at a time changed Hue, Sat and Lum with
 * each; Hue 4, 40 changed Red, Green and Blue), the typed text stays as
 * typed, and an emptied field changes none of the others. Not measured:
 * text pasted that holds other characters (refused as a whole here, as a
 * character that is not a digit).
 */
export function inputField(
  fields: ColorFields,
  field: Field,
  text: string,
): FieldInput {
  if (!/^\d*$/.test(text)) {
    return { fields, refused: 'not-a-digit' };
  }
  if (text.length > 3) {
    return { fields, refused: 'too-long' };
  }
  if (text === '') {
    return {
      fields: { ...fields, texts: { ...fields.texts, [field]: '' } },
    };
  }
  const limit = FIELD_LIMITS[field];
  const typed = Number(text);
  const value = Math.min(typed, limit);
  const shown = typed > limit ? `${limit}` : text;
  const next = isHlsField(field)
    ? getHlsFields({ ...fields.hls, [field]: value })
    : getRgbFields({ ...fields.rgb, [field]: value });
  return {
    fields: { ...next, texts: { ...next.texts, [field]: shown } },
  };
}

/**
 * Returns the fields after the focus left a field: an empty one shows its
 * number again.
 *
 * Measured in Windows 95 Paint: Green emptied and Tab showed its 128 of
 * before again.
 */
export function leaveField(fields: ColorFields, field: Field): ColorFields {
  if (fields.texts[field] !== '') {
    return fields;
  }
  const value = isHlsField(field) ? fields.hls[field] : fields.rgb[field];
  return { ...fields, texts: { ...fields.texts, [field]: `${value}` } };
}
