import { getTextKeyCommand, isNativePasteKey, type TextKey } from './text-keys';

/**
 * Returns the key with the given modifiers, written as "Ctrl+Shift+End".
 */
function keyOf(name: string): TextKey {
  const parts = name.split('+');
  const key = parts.pop() || '+';
  return {
    key,
    code: { Add: 'NumpadAdd', Subtract: 'NumpadSubtract' }[key] ?? '',
    ctrlKey: parts.includes('Ctrl'),
    metaKey: parts.includes('Cmd'),
    shiftKey: parts.includes('Shift'),
    altKey: parts.includes('Alt'),
  };
}

describe('getTextKeyCommand', () => {
  // Measured in Windows 95 Paint.
  test.each([
    'ArrowLeft left',
    'ArrowRight right',
    'ArrowUp up',
    'ArrowDown down',
    'Home lineStart',
    'End lineEnd',
    'Ctrl+ArrowLeft wordLeft',
    'Ctrl+ArrowRight wordRight',
    'Ctrl+Home textStart',
    'Ctrl+End textEnd',
    'Shift+ArrowLeft left',
    'Ctrl+Shift+End textEnd',
    'Cmd+ArrowRight wordRight',
  ])('moves the caret with %s', (row) => {
    const [name, move] = row.split(' ');
    expect(getTextKeyCommand(keyOf(name))).toEqual({
      type: 'move',
      move,
      extend: name.includes('Shift'),
    });
  });

  // Measured in Windows 95 Paint.
  test.each([
    ['Enter Ctrl+Enter Shift+Enter', { type: 'insert', text: '\n' }],
    ['Tab', { type: 'insert', text: '\t' }],
    ['Alt+Enter Insert PageUp Shift+PageDown Add Subtract', { type: 'ignore' }],
    ['Ctrl+ArrowUp Ctrl+ArrowDown', { type: 'ignore' }],
    ['Shift+Tab Ctrl+Tab', { type: 'insert', text: '\t' }],
    ['Ctrl+Backspace', { type: 'ignore' }],
    ['Ctrl+Delete', { type: 'deleteToLineEnd' }],
    ['Ctrl+h', { type: 'deleteBack' }],
    ['Ctrl+z Cmd+z Alt+Backspace Ctrl+Shift+Z', { type: 'undo' }],
    ['Ctrl+x Shift+Delete Ctrl+Shift+X', { type: 'cut' }],
    ['Ctrl+c Ctrl+Insert Ctrl+Shift+C', { type: 'copy' }],
    ['Ctrl+v Shift+Insert Ctrl+Shift+V', { type: 'paste' }],
    ['Ctrl+l', { type: 'selectAll' }],
    ['Backspace Delete', { type: 'native' }],
  ])('carries out %s in the box', (names, command) => {
    for (const name of names.split(' ')) {
      expect(getTextKeyCommand(keyOf(name))).toEqual(command);
    }
  });

  // Measured in Windows 95 Paint: these are Paint's commands, also with a
  // box open; letters are typed by the field itself. The Ctrl+Shift letters
  // do nothing in the box (2 of 2 each), and the application has no
  // shortcut for them.
  test.each([
    'Ctrl+a',
    'Ctrl+t',
    'Ctrl+i',
    'Ctrl+PageDown',
    'Alt+e',
    'a',
    '+',
    'Ctrl+Shift+L',
    'Ctrl+Shift+A',
    'Ctrl+Shift+T',
    'Ctrl+Shift+E',
    'h',
    'Shift+H',
  ])('leaves %s to others', (name) => {
    expect(getTextKeyCommand(keyOf(name))).toBeUndefined();
  });
});

describe('isNativePasteKey', () => {
  test.each([
    ['Cmd+v', true, true],
    ['Ctrl+v', true, false],
    ['Shift+Insert', true, false],
    ['Ctrl+v', false, true],
    ['Shift+Insert', false, true],
    ['Cmd+v', false, false],
  ])(
    'tells for %s (Mac: %s) that the browser pastes: %s',
    (name, isMac, native) => {
      expect(isNativePasteKey(keyOf(name), isMac)).toBe(native);
    },
  );
});

describe('getTextKeyCommand with keys that were not measured', () => {
  // Caps Lock gives the letters in upper case: Ctrl+Z is still Undo.
  test('takes a letter in upper case without Shift', () => {
    expect(getTextKeyCommand(keyOf('Ctrl+Z'))).toEqual({ type: 'undo' });
  });

  // Ctrl+H with Caps Lock deletes as Ctrl+H does, and so does Ctrl+Shift+H,
  // measured in Windows 95 Paint (2 of 2); Command+H hides the browser's
  // window on a Mac and is not the box's.
  test.each([
    ['Ctrl+H', { type: 'deleteBack' }],
    ['Ctrl+Shift+H', { type: 'deleteBack' }],
    ['Cmd+h', undefined],
    ['Ctrl+Cmd+h', undefined],
  ])('takes %s for the box: %o', (name, command) => {
    expect(getTextKeyCommand(keyOf(name))).toEqual(command);
  });

  // Option+Tab of a Mac would take the keys from the box.
  test('keeps Alt+Tab from the browser', () => {
    expect(getTextKeyCommand(keyOf('Alt+Tab'))).toEqual({ type: 'ignore' });
  });

  test.each([
    ['Cmd+V', true, true],
    ['Ctrl+V', false, true],
  ])(
    'pastes natively with %s in upper case (Mac: %s): %s',
    (name, isMac, native) => {
      expect(isNativePasteKey(keyOf(name), isMac)).toBe(native);
    },
  );
});
