export type StretchSkewFieldName =
  'stretchHorizontal' | 'stretchVertical' | 'skewHorizontal' | 'skewVertical';

/**
 * A field of the Stretch and Skew dialog with its radio button.
 */
export interface StretchSkewField {
  name: StretchSkewFieldName;
  group: 'stretch' | 'skew';
  horizontal: boolean;
  caption: string;
  mnemonic: string;
  /**
   * What the radio button and the field are called for those who cannot
   * see which group they lie in.
   */
  choice: string;
  label: string;
  unit: string;
  smallest: number;
  largest: number;
  /**
   * What the message box says when the field holds no whole number.
   */
  notANumber: string;
}

const STRETCH = {
  group: 'stretch',
  unit: '%',
  smallest: 1,
  largest: 500,
  notANumber: 'Please enter an integer.',
} as const;

const SKEW = {
  group: 'skew',
  unit: 'Degrees',
  smallest: 0,
  largest: 89,
  notANumber: 'Please enter a positive integer.',
} as const;

/**
 * The fields of the Stretch and Skew dialog, in the order in which OK
 * checks them.
 *
 * Measured in Windows 95 Paint: OK checks all four fields, also those whose
 * radio button is not chosen, the two of the Skew group first: Horizontal,
 * then Vertical; then Vertical and Horizontal of the Stretch group. The
 * first field that does not hold a fitting number brings up a message box,
 * and the dialog stays open.
 */
export const STRETCH_SKEW_FIELDS: readonly StretchSkewField[] = [
  {
    ...SKEW,
    name: 'skewHorizontal',
    horizontal: true,
    caption: 'Horizontal:',
    mnemonic: 'o',
    choice: 'Skew horizontally',
    label: 'Skew horizontally, in degrees',
  },
  {
    ...SKEW,
    name: 'skewVertical',
    horizontal: false,
    caption: 'Vertical:',
    mnemonic: 'e',
    choice: 'Skew vertically',
    label: 'Skew vertically, in degrees',
  },
  {
    ...STRETCH,
    name: 'stretchVertical',
    horizontal: false,
    caption: 'Vertical:',
    mnemonic: 'V',
    choice: 'Stretch vertically',
    label: 'Stretch vertically, in percent',
  },
  {
    ...STRETCH,
    name: 'stretchHorizontal',
    horizontal: true,
    caption: 'Horizontal:',
    mnemonic: 'H',
    choice: 'Stretch horizontally',
    label: 'Stretch horizontally, in percent',
  },
];

/**
 * Returns the text of the message box that OK brings up for the value of a
 * field, or undefined if the value fits.
 *
 * Measured in Windows 95 Paint: a field takes a whole number, with a plus or
 * a minus sign and with blanks before and after it (" 50", "50 ", "+50",
 * "+5"). Stretch takes 1 to 500 percent; anything else that is a whole
 * number, also 0, -1, -5 and 12345678901, brings up "Please enter an
 * integer between 1 and 500.", and an empty field, "a", "1.5" and "50a"
 * bring up "Please enter an integer.". Skew takes 0 to 89 degrees, with
 * blanks as well (" 5", "5 "); -1, -90, 90 and 95 bring up "Please enter an
 * integer between 0 and 89.", and an empty field, "a" and "1.5" bring up
 * "Please enter a positive integer.". So does "-0": a number that fits but
 * has a minus sign is no positive integer.
 */
export function checkStretchSkewField(
  field: StretchSkewField,
  value: string,
): string | undefined {
  if (!/^\s*[+-]?\d+\s*$/.test(value)) {
    return field.notANumber;
  }

  const number = Number(value);
  if (number < field.smallest || number > field.largest) {
    return `Please enter an integer between ${field.smallest} and ${field.largest}.`;
  }

  // Only a Skew field takes 0, so only there a minus sign can go with a
  // number that fits.
  return value.trim().startsWith('-') ? field.notANumber : undefined;
}

/**
 * Returns the field whose underlined letter a key press stands for, if any.
 *
 * The letter that the key types counts, wherever the layout of the keyboard
 * has it. A key that types no letter of the Latin alphabet stands for the
 * letter at its place on a US keyboard: on a Mac, the Option key makes the
 * letter keys type other characters, and other alphabets have no H or V.
 */
export function getStretchSkewFieldByKey({
  key,
  code,
}: Pick<KeyboardEvent, 'key' | 'code'>): StretchSkewField | undefined {
  const typesLetter = /^[a-z]$/i.test(key);
  return STRETCH_SKEW_FIELDS.find(({ mnemonic }) =>
    typesLetter
      ? key.toLowerCase() === mnemonic.toLowerCase()
      : code === `Key${mnemonic.toUpperCase()}`,
  );
}
