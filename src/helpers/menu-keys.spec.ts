import type { MenuEntry, MenuSeparator } from '../models/menu';
import {
  getMenuKeyResult,
  isMenuKeyKeptByRightButton,
  MenuKey,
  MenuKeyResult,
} from './menu-keys';

/**
 * A menu shaped like the menu of a selection: the captions with their
 * mnemonics, "|" for a separator.
 */
const ENTRIES: (MenuEntry | MenuSeparator)[] = [
  'Cu&t',
  '&Copy',
  '&Paste',
  'C&lear Selection',
  'Select &All',
  '|',
  'C&opy To',
  'Paste &From',
  '|',
  'Flip/&Rotate',
  '&Stretch/Skew',
  '&Invert Colors',
].map((text) => {
  if (text === '|') {
    return { separator: true };
  }
  const index = text.indexOf('&');
  return {
    caption: text.replace('&', ''),
    mnemonic: text[index + 1],
    helpText: '',
  };
});

/**
 * Returns what the key does with nothing selected: Cut, Copy, Clear
 * Selection and Copy To are grey then.
 */
function press(
  highlighted: number,
  key: string,
  ctrlKey = false,
): MenuKeyResult {
  const grey = ['Cut', 'Copy', 'Clear Selection', 'Copy To'];
  const menuKey: MenuKey = { key, ctrlKey, metaKey: false };
  return getMenuKeyResult(
    ENTRIES,
    highlighted,
    menuKey,
    ({ caption }) => !grey.includes(caption),
  );
}

describe('getMenuKeyResult', () => {
  // Measured in Windows 95, in the menu of a selection: the lines between
  // the entries are passed over, and the menu goes on at its other end.
  test.each<[string, number, string, number]>([
    ['Down with nothing highlighted: the first entry', -1, 'ArrowDown', 0],
    ['Down: the next entry', 0, 'ArrowDown', 1],
    ['Up with nothing highlighted: the last entry', -1, 'ArrowUp', 11],
    ['Up from the first entry: the last one', 0, 'ArrowUp', 11],
    ['Up from the last entry: the one before', 11, 'ArrowUp', 10],
    ['Down from the last entry: the first one', 11, 'ArrowDown', 0],
    ['Down over a line', 4, 'ArrowDown', 6],
    ['Up over a line', 6, 'ArrowUp', 4],
  ])('highlights with %s', (_case, highlighted, key, index) => {
    expect(press(highlighted, key)).toEqual({ type: 'highlight', index });
  });

  // Measured in Windows 95: Enter chooses the highlighted entry, a mnemonic
  // its entry at once, whatever is highlighted.
  test.each<[string, number, string, number]>([
    ['Enter on the highlighted entry', 11, 'Enter', 11],
    ['the mnemonic of Invert Colors', -1, 'i', 11],
    ['the mnemonic as a capital letter', 3, 'I', 11],
    ['the mnemonic of Flip/Rotate', -1, 'r', 9],
    ['the mnemonic of Paste', 0, 'p', 2],
  ])('chooses with %s', (_case, highlighted, key, index) => {
    expect(press(highlighted, key)).toEqual({ type: 'choose', index });
  });

  // Measured in Windows 95: these keys close the menu and choose nothing.
  test.each<[string, number, string]>([
    ['Esc', 2, 'Escape'],
    ['Alt', -1, 'Alt'],
    ['F10', -1, 'F10'],
    ['Enter with nothing highlighted', -1, 'Enter'],
    ['the mnemonic of a grey entry', -1, 't'],
    ['Enter on a grey entry', 0, 'Enter'],
  ])('closes the menu with %s', (_case, highlighted, key) => {
    expect(press(highlighted, key)).toEqual({ type: 'close' });
  });

  // Measured in Windows 95: the menu stays open, and nothing changes.
  test.each<[string, string, boolean]>([
    ['a letter that is no mnemonic', 'z', false],
    ['Left', 'ArrowLeft', false],
    ['Right', 'ArrowRight', false],
    ['Home', 'Home', false],
    ['End', 'End', false],
    ['a shortcut of the menus (Ctrl+L)', 'l', true],
  ])('does nothing with %s', (_case, key, ctrlKey) => {
    expect(press(10, key, ctrlKey)).toEqual({ type: 'none' });
  });
});

describe('getMenuKeyResult in a menu without mnemonics', () => {
  const entries: (MenuEntry | MenuSeparator)[] = [
    'Undo',
    '|',
    'Cut',
    'Copy',
    'Paste',
    'Clear Selection',
    'Select All',
    '|',
    'Text Toolbar',
  ].map((caption) =>
    caption === '|' ? { separator: true } : { caption, helpText: '' },
  );
  const menuKey = (key: string): MenuKey => ({
    key,
    ctrlKey: false,
    metaKey: false,
  });

  // Measured in Windows 95 Paint, in the menu of a box for a text: "t"
  // switched Text Toolbar, "u" chose Undo, "p" Paste, "s" Select All.
  test.each([
    ['t', 8],
    ['U', 0],
    ['p', 4],
    ['s', 6],
  ])('chooses with %s the one entry that begins with it', (key, index) => {
    expect(getMenuKeyResult(entries, -1, menuKey(key), () => true)).toEqual({
      type: 'choose',
      index,
    });
  });

  // Measured there: "c" closed the menu and changed nothing, with and
  // without selected text.
  test('closes the menu with a letter that begins several entries', () => {
    expect(getMenuKeyResult(entries, -1, menuKey('c'), () => true)).toEqual({
      type: 'close',
    });
  });

  // Not measured: a letter that begins no entry does nothing, as in the
  // menu of a selection.
  test('does nothing with a letter that begins no entry', () => {
    expect(getMenuKeyResult(entries, -1, menuKey('z'), () => true)).toEqual({
      type: 'none',
    });
  });
});

describe('isMenuKeyKeptByRightButton', () => {
  // Measured in the menu of a selection opened by a right press: Esc,
  // Shift+Esc, Down, Up, Enter and a mnemonic change nothing while the
  // right button is held; after the release, Esc closes the menu.
  test.each<[number, boolean]>([
    [2, true],
    [3, true],
    [6, true],
    [0, false],
    [1, false],
    [4, false],
  ])('with the buttons %d: %s', (buttons, kept) => {
    expect(isMenuKeyKeptByRightButton(buttons)).toBe(kept);
  });
});
