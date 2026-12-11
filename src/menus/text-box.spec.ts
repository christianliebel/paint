import type { MenuEntry } from '../models/menu';
import { editMenu } from './edit';
import { TEXT_BOX_MENU_ENTRIES } from './text-box';
import { viewMenu } from './view';

describe('TEXT_BOX_MENU_ENTRIES', () => {
  // Measured in Windows 95 Paint, `s32-clip2`: Undo; Cut, Copy, Paste,
  // Clear Selection, Select All; Text Toolbar, without mnemonics.
  test('holds the entries of the menu of an open box for a text', () => {
    expect(
      TEXT_BOX_MENU_ENTRIES.map((entry) =>
        'separator' in entry ? '|' : entry.caption,
      ),
    ).toEqual([
      'Undo',
      '|',
      'Cut',
      'Copy',
      'Paste',
      'Clear Selection',
      'Select All',
      '|',
      'Text Toolbar',
    ]);
    expect(
      TEXT_BOX_MENU_ENTRIES.filter((entry) => (entry as MenuEntry).mnemonic),
    ).toEqual([]);
  });

  test('carries out the commands of the Edit and the View menu', () => {
    const commands = [...(editMenu.entries ?? []), ...(viewMenu.entries ?? [])]
      .filter((entry): entry is MenuEntry => 'instance' in entry)
      .map(({ instance }) => instance);
    for (const entry of TEXT_BOX_MENU_ENTRIES) {
      if (!('separator' in entry)) {
        expect(commands).toContain(entry.instance);
      }
    }
  });
});
