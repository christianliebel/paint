/**
 * Returns the letter of the Latin alphabet, in lower case, that a key press
 * stands for when it chooses an underlined letter, or undefined.
 *
 * The letter that the key types counts, wherever the layout of the keyboard
 * has it: on a German keyboard, the key marked Y lies where a US keyboard
 * has Z. A key that types no letter of the Latin alphabet stands for the
 * letter at its place on a US keyboard: on a Mac, the Option key makes the
 * letter keys type other characters, and other alphabets have no Latin
 * letters.
 */
export function getKeyLetter({
  key,
  code,
}: Pick<KeyboardEvent, 'key' | 'code'>): string | undefined {
  if (/^[a-z]$/i.test(key)) {
    return key.toLowerCase();
  }
  const place = /^Key([A-Z])$/.exec(code);
  return place?.[1].toLowerCase();
}
