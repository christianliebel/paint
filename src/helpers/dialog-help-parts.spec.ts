import { DIALOG_HELP_TEXTS } from '../data/dialog-help';
import { DIALOG_HELP_PARTS } from './dialog-help-parts';

describe('the parts of the dialogs that have a help window', () => {
  const used = new Set(
    Object.values(DIALOG_HELP_PARTS).flatMap((parts) =>
      parts.map(({ key }) => key),
    ),
  );

  it('are the parts of the five dialogs with a question-mark button', () => {
    expect(
      Object.keys(DIALOG_HELP_PARTS).sort((a, b) => a.localeCompare(b)),
    ).toEqual([
      'paint-dialog-attributes',
      'paint-dialog-custom-zoom',
      'paint-dialog-edit-colors',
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
  // its number, five option buttons, a group, two buttons. Edit Colors: two
  // groups of cells with their captions, three buttons, and expanded the
  // matrix, the luminosity bar, the sample with the two words of its
  // caption, six fields with their captions and one more button.
  test.each([
    ['paint-dialog-attributes', 14],
    ['paint-dialog-stretch-skew', 20],
    ['paint-dialog-flip-and-rotate', 9],
    ['paint-dialog-custom-zoom', 10],
    ['paint-dialog-edit-colors', 25],
  ])('of %s are %i', (dialog, count) => {
    expect(DIALOG_HELP_PARTS[dialog]).toHaveLength(count);
  });
});

// Which part of a dialog shows which text, part by part in the order they
// are looked for: [selectors of the part, key]. A dialog can be added here
// with its own table.
const PINNED_PARTS: Record<string, [string, string][]> = {
  'paint-dialog-edit-colors': [
    ['.cells.basic', 'edit-colors-basic'],
    ['.label.basic', 'edit-colors-basic'],
    ['.cells.custom', 'edit-colors-custom'],
    ['.label.custom', 'edit-colors-custom'],
    ['paint-button.define', 'edit-colors-define'],
    ['paint-button.ok', 'common-ok'],
    ['paint-button.cancel', 'common-cancel'],
    ['.matrix-frame', 'edit-colors-matrix'],
    ['.bar-frame', 'edit-colors-luminosity'],
    ['.sample', 'edit-colors-sample'],
    ['.sample-label > .color', 'edit-colors-sample'],
    ['.sample-label > .solid', 'edit-colors-sample'],
    ...[
      ['h', 'hue'],
      ['s', 'sat'],
      ['l', 'lum'],
      ['r', 'red'],
      ['g', 'green'],
      ['b', 'blue'],
    ].flatMap(([field, name]): [string, string][] => [
      [`input[name="${field}"]`, `edit-colors-${name}`],
      [`span.field-label[data-field="${field}"]`, `edit-colors-${name}`],
    ]),
    ['paint-button.add', 'edit-colors-add'],
  ],
};

describe.each(Object.entries(PINNED_PARTS))(
  'the help windows of %s',
  (dialog, table) => {
    it('belong to the parts as listed', () => {
      expect(
        DIALOG_HELP_PARTS[dialog].map(({ selectors, key }) => [
          selectors.join(', '),
          key,
        ]),
      ).toEqual(table);
    });
  },
);
