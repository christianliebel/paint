import { takesFocus } from './dialog-focus';

describe('takesFocus', () => {
  // Measured in Windows 95 Paint: a press on a disabled option button or on
  // the dialog's face beside an option button left the focus where it was;
  // an option button, a field and a button take it.
  test.each([
    ['an option button', [{ tagName: 'INPUT', disabled: false }], true],
    ['a disabled option button', [{ tagName: 'INPUT', disabled: true }], false],
    [
      'the text of a button',
      [{ tagName: 'DIV' }, { tagName: 'PAINT-BUTTON' }],
      true,
    ],
    [
      'the face of the dialog',
      [{ tagName: 'DIV' }, { tagName: 'PAINT-WINDOW' }],
      false,
    ],
    ['a caption', [{ tagName: 'SPAN' }, { tagName: 'LABEL' }], false],
  ])('%s: %s', (_name, path, expected) => {
    expect(takesFocus(path)).toBe(expected);
  });
});
