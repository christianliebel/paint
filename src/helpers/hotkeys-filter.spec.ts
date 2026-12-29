import { isComposingKey, isHotkeyHeard } from './hotkeys-filter';

/**
 * An event whose target the document sees is the given element; the
 * element where the key was really pressed comes first in its composed
 * path.
 */
function keyIn(
  target: object,
  pressedIn: object = target,
): { target: object; composedPath: () => object[] } {
  return { target, composedPath: () => [pressedIn, target] };
}

describe('isHotkeyHeard', () => {
  test('hears a key pressed in an application', () => {
    expect(isHotkeyHeard(keyIn({ tagName: 'PAINT-APP' }))).toBe(true);
  });

  // The box for a text, the size field of the Fonts window and the fields
  // of the dialogs leave the shortcuts to the application.
  test.each([
    ['the box for a text', { tagName: 'TEXTAREA' }],
    ['a field for a size', { tagName: 'INPUT', type: 'text' }],
  ])('hears a key pressed in %s of an application', (_, field) => {
    expect(isHotkeyHeard(keyIn({ tagName: 'PAINT-APP' }, field))).toBe(true);
  });

  /**
   * An element with the given classes.
   */
  const withClasses = (tagName: string, ...classes: string[]) => ({
    tagName,
    type: 'text',
    classList: { contains: (token: string) => classes.includes(token) },
  });

  test('hears a key pressed in a field of the Fonts window', () => {
    expect(
      isHotkeyHeard(
        keyIn({ tagName: 'PAINT-APP' }, withClasses('INPUT', 'field')),
      ),
    ).toBe(true);
  });

  // Del, Ctrl+Z, Ctrl+X, Ctrl+C and Ctrl+V edit the field.
  test('leaves a key pressed in an edit control of a dialog to it', () => {
    expect(
      isHotkeyHeard(
        keyIn(
          { tagName: 'PAINT-APP' },
          withClasses('INPUT', 'edit-control', 'width'),
        ),
      ),
    ).toBe(false);
  });

  test('hears a key without a composed path by its target', () => {
    expect(isHotkeyHeard({ target: { tagName: 'PAINT-APP' } })).toBe(true);
  });

  test('hears a key pressed in the host of a shadow root around one', () => {
    expect(
      isHotkeyHeard(
        keyIn({ tagName: 'HOST-ELEMENT' }, { tagName: 'TEXTAREA' }),
      ),
    ).toBe(true);
  });

  test('leaves a key of a composition to the input method', () => {
    expect(
      isHotkeyHeard({ ...keyIn({ tagName: 'PAINT-APP' }), isComposing: true }),
    ).toBe(false);
  });

  test('leaves a key with the key code of a composition to the input method', () => {
    expect(
      isHotkeyHeard({ ...keyIn({ tagName: 'PAINT-APP' }), keyCode: 229 }),
    ).toBe(false);
  });

  test('hears a key after a composition', () => {
    expect(
      isHotkeyHeard({
        ...keyIn({ tagName: 'PAINT-APP' }),
        isComposing: false,
        keyCode: 90,
      }),
    ).toBe(true);
  });

  test('hears a key pressed on the page', () => {
    expect(isHotkeyHeard(keyIn({ tagName: 'BODY' }))).toBe(true);
  });

  test.each([
    ['a text area', { tagName: 'TEXTAREA' }],
    ['a text input', { tagName: 'INPUT', type: 'text' }],
    ['a number input', { tagName: 'INPUT', type: 'number' }],
    ['an input without a type', { tagName: 'INPUT' }],
    ['a select', { tagName: 'SELECT' }],
    ['an editable element', { tagName: 'DIV', isContentEditable: true }],
    [
      'a read-only editable element',
      { tagName: 'DIV', isContentEditable: true, readOnly: true },
    ],
  ])('leaves a key pressed in %s of the page to it', (_, field) => {
    expect(isHotkeyHeard(keyIn(field))).toBe(false);
  });

  test.each([
    'checkbox',
    'radio',
    'range',
    'button',
    'file',
    'reset',
    'submit',
    'color',
  ])('hears a key pressed in a %s input of the page', (type) => {
    expect(isHotkeyHeard(keyIn({ tagName: 'INPUT', type }))).toBe(true);
  });

  test.each([
    ['input', { tagName: 'INPUT', type: 'text', readOnly: true }],
    ['text area', { tagName: 'TEXTAREA', readOnly: true }],
  ])('hears a key pressed in a read-only %s of the page', (_, field) => {
    expect(isHotkeyHeard(keyIn(field))).toBe(true);
  });

  test('hears a key pressed in an element without a tag name', () => {
    expect(isHotkeyHeard(keyIn({}))).toBe(true);
  });

  test('falls back to the source element of older browsers', () => {
    expect(
      isHotkeyHeard({ target: null, srcElement: { tagName: 'TEXTAREA' } }),
    ).toBe(false);
  });
});

describe('isComposingKey', () => {
  test.each([
    ['during a composition', { isComposing: true, keyCode: 229 }, true],
    [
      'that Safari sends at the end',
      { isComposing: false, keyCode: 229 },
      true,
    ],
    ['of a composition without a code', { isComposing: true }, true],
    ['of its own', { isComposing: false, keyCode: 27 }, false],
    ['without either', {}, false],
  ])('tells a key %s', (_, event, expected) => {
    expect(isComposingKey(event)).toBe(expected);
  });
});
