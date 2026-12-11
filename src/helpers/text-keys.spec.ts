import { getTextKeyCommand, isNativePasteKey, type TextKey } from './text-keys';

/**
 * Returns the key with the given modifiers, written as "Ctrl+Shift+End".
 */
function keyOf(name: string): TextKey {
  const parts = name.split('+');
  const key = parts.pop() || '+';
  return {
    key,
    code: key === 'Add' ? 'NumpadAdd' : '',
    ctrlKey: parts.includes('Ctrl'),
    metaKey: parts.includes('Cmd'),
    shiftKey: parts.includes('Shift'),
    altKey: parts.includes('Alt'),
  };
}

describe('getTextKeyCommand', () => {
  // Measured in Windows 95 Paint, `more2/e-01-caret`, `e-02-shift`.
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

  // Measured in Windows 95 Paint, `more2/e-03` to `e-09`, `e-08-commands`.
  test.each([
    ['Enter Ctrl+Enter Shift+Enter', { type: 'insert', text: '\n' }],
    ['Tab', { type: 'insert', text: '\t' }],
    ['Alt+Enter Insert PageUp Shift+PageDown Add', { type: 'ignore' }],
    ['Ctrl+ArrowUp Ctrl+ArrowDown', { type: 'ignore' }],
    ['Shift+Tab', { type: 'insert', text: '\t' }],
    ['Ctrl+Backspace', { type: 'ignore' }],
    ['Ctrl+Delete', { type: 'deleteToLineEnd' }],
    ['Ctrl+z Cmd+z Alt+Backspace', { type: 'undo' }],
    ['Ctrl+x Shift+Delete', { type: 'cut' }],
    ['Ctrl+c Ctrl+Insert', { type: 'copy' }],
    ['Ctrl+v Shift+Insert', { type: 'paste' }],
    ['Ctrl+l', { type: 'selectAll' }],
    ['Backspace Delete', { type: 'native' }],
  ])('carries out %s in the box', (names, command) => {
    for (const name of names.split(' ')) {
      expect(getTextKeyCommand(keyOf(name))).toEqual(command);
    }
  });

  // Measured in Windows 95 Paint: these are Paint's commands, also with a
  // box open; letters are typed by the field itself.
  test.each(['Ctrl+a', 'Ctrl+t', 'Ctrl+i', 'Ctrl+PageDown', 'Alt+e', 'a', '+'])(
    'leaves %s to others',
    (name) => {
      expect(getTextKeyCommand(keyOf(name))).toBeUndefined();
    },
  );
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
