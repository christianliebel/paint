import { DIALOG_HELP_TEXTS } from '../data/dialog-help';
import { DIALOG_HELP_PARTS } from './dialog-help-parts';

describe('the parts of the dialogs that have a help window', () => {
  const used = new Set(
    Object.values(DIALOG_HELP_PARTS).flatMap((parts) =>
      parts.map(({ key }) => key),
    ),
  );

  it('are the parts of the four dialogs with a question-mark button', () => {
    expect(
      Object.keys(DIALOG_HELP_PARTS).sort((a, b) => a.localeCompare(b)),
    ).toEqual([
      'paint-dialog-attributes',
      'paint-dialog-custom-zoom',
      'paint-dialog-flip-and-rotate',
      'paint-dialog-stretch-skew',
    ]);
  });

  test.each(Object.keys(DIALOG_HELP_TEXTS))('use the text %s', (key) => {
    expect(used.has(key as keyof typeof DIALOG_HELP_TEXTS)).toBe(true);
  });

  test.each([...used])('have a text for %s', (key) => {
    expect(DIALOG_HELP_TEXTS[key].trim()).not.toBe('');
  });

  // Measured in Windows 95 Paint: how many parts of each dialog show a help
  // window. Attributes: two texts, two fields, five option buttons, two
  // groups, three buttons. Stretch and Skew: four rows of a picture, an
  // option button, a field and a unit, two groups, two buttons. Flip and
  // Rotate: six option buttons, a group, two buttons. Custom Zoom: a text and
  // its number, five option buttons, a group, two buttons.
  test.each([
    ['paint-dialog-attributes', 14],
    ['paint-dialog-stretch-skew', 20],
    ['paint-dialog-flip-and-rotate', 9],
    ['paint-dialog-custom-zoom', 10],
  ])('of %s are %i', (dialog, count) => {
    expect(DIALOG_HELP_PARTS[dialog]).toHaveLength(count);
  });
});
