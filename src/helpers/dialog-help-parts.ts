import type { DialogHelpKey } from './dialog-help';

/**
 * A part of a dialog that has a help window: the key of its text and the
 * elements of the dialog that make it up, as selectors in the dialog's own
 * shadow root. The part covers the boxes of the first element of each
 * selector.
 */
export interface HelpPart {
  key: DialogHelpKey;
  selectors: readonly string[];
}

const part = (key: DialogHelpKey, ...selectors: string[]): HelpPart => ({
  key,
  selectors,
});

/**
 * An option button of a dialog, with its circle and its caption.
 */
const option = (key: DialogHelpKey, value: string): HelpPart =>
  part(key, `label:has(> input[value="${value}"])`);

/**
 * The first, second or third button of a dialog's column of buttons.
 */
const button = (key: DialogHelpKey, n: number): HelpPart =>
  part(key, `.buttons > paint-button:nth-of-type(${n})`);

/**
 * The parts of a row of Stretch and Skew: its picture, its option button,
 * its field and the unit after it all show the row's help window.
 */
const row = (key: DialogHelpKey, name: string, picture: string): HelpPart[] =>
  [`svg.${picture}`, `label.${name}`, `input.${name}`, `span.unit.${name}`].map(
    (selector) => part(key, selector),
  );

/**
 * A field of Options > Edit Colors and its caption, which shows the
 * field's help window at the caption's own place.
 */
const field = (key: DialogHelpKey, name: string): HelpPart[] => [
  part(key, `input[name="${name}"]`),
  part(key, `span.field-label[data-field="${name}"]`),
];

/**
 * The parts of the dialogs that have a help window, by the dialogs' element
 * names, in the order they are looked for under the pointer: a group box
 * comes after the parts inside it.
 *
 * Measured in Windows 95 Paint, part by part: a text beside a field shows
 * the field's help window, and so do the pictures and units of Stretch and
 * Skew; parts that cannot be used have help too, except the grey Define
 * Custom Colors >> button of Edit Colors, which does not take presses
 * here; the groups of Attributes, Stretch and Skew and Flip and Rotate
 * show one text that is the same in every dialog, and so do OK and Cancel.
 * In Custom Zoom the group and its five option buttons show one window,
 * each at its own place, and the current zoom and its caption another. In Edit Colors a group of cells
 * shows one window for all its cells and its caption, each at its own
 * place; so does a field with its caption, and the sample with both words
 * of its caption. The face of a dialog has none.
 */
export const DIALOG_HELP_PARTS: Readonly<Record<string, readonly HelpPart[]>> =
  {
    'paint-dialog-attributes': [
      part('attributes-width', '.dimensions > span:nth-of-type(1)'),
      part('attributes-width', 'input[name="width"]'),
      part('attributes-height', '.dimensions > span:nth-of-type(2)'),
      part('attributes-height', 'input[name="height"]'),
      option('attributes-inches', 'inches'),
      option('attributes-cm', 'cm'),
      option('attributes-pels', 'pels'),
      option('attributes-black-and-white', 'black-and-white'),
      option('attributes-colors', 'colors'),
      part('common-group', 'form > fieldset:nth-of-type(1)'),
      part('common-group', 'form > fieldset:nth-of-type(2)'),
      button('common-ok', 1),
      button('common-cancel', 2),
      button('attributes-default', 3),
    ],
    'paint-dialog-stretch-skew': [
      ...row(
        'stretch-skew-stretch-horizontal',
        'stretchHorizontal',
        'stretch-horizontal',
      ),
      ...row(
        'stretch-skew-stretch-vertical',
        'stretchVertical',
        'stretch-vertical',
      ),
      ...row(
        'stretch-skew-skew-horizontal',
        'skewHorizontal',
        'skew-horizontal',
      ),
      ...row('stretch-skew-skew-vertical', 'skewVertical', 'skew-vertical'),
      part('common-group', '.group.stretch', '.caption.stretch'),
      part('common-group', '.group.skew', '.caption.skew'),
      part('common-ok', 'paint-button.ok'),
      part('common-cancel', 'paint-button.cancel'),
    ],
    'paint-dialog-flip-and-rotate': [
      option('flip-rotate-flip-horizontal', 'flip-horizontal'),
      option('flip-rotate-flip-vertical', 'flip-vertical'),
      option('flip-rotate-rotate', 'rotate'),
      option('flip-rotate-rotate', '90'),
      option('flip-rotate-rotate', '180'),
      option('flip-rotate-rotate', '270'),
      part('common-group', 'fieldset'),
      button('common-ok', 1),
      button('common-cancel', 2),
    ],
    'paint-dialog-custom-zoom': [
      part('custom-zoom-current', '.current-level > span.label'),
      part('custom-zoom-current', '.current-level > span:not(.label)'),
      ...['1', '2', '4', '6', '8'].map((size) =>
        option('custom-zoom-zoom-to', size),
      ),
      part('custom-zoom-zoom-to', 'fieldset'),
      button('common-ok', 1),
      button('common-cancel', 2),
    ],
    'paint-dialog-edit-colors': [
      part('edit-colors-basic', '.cells.basic'),
      part('edit-colors-basic', '.label.basic'),
      part('edit-colors-custom', '.cells.custom'),
      part('edit-colors-custom', '.label.custom'),
      part('edit-colors-define', 'paint-button.define'),
      part('common-ok', 'paint-button.ok'),
      part('common-cancel', 'paint-button.cancel'),
      part('edit-colors-matrix', '.matrix-frame'),
      part('edit-colors-luminosity', '.bar-frame'),
      part('edit-colors-sample', '.sample'),
      part('edit-colors-sample', '.sample-label > .color'),
      part('edit-colors-sample', '.sample-label > .solid'),
      ...field('edit-colors-hue', 'h'),
      ...field('edit-colors-sat', 's'),
      ...field('edit-colors-lum', 'l'),
      ...field('edit-colors-red', 'r'),
      ...field('edit-colors-green', 'g'),
      ...field('edit-colors-blue', 'b'),
      part('edit-colors-add', 'paint-button.add'),
    ],
  };
