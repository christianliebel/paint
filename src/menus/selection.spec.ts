import type { MenuEntry } from '../models/menu';
import { editMenu } from './edit';
import { imageMenu } from './image';
import { SELECTION_MENU_ENTRIES } from './selection';

describe('SELECTION_MENU_ENTRIES', () => {
  // Measured in Windows 95: the entries, the separators and the mnemonics.
  test('lists the entries of the menu of a selection', () => {
    const captions = SELECTION_MENU_ENTRIES.map((entry) =>
      'separator' in entry ? '|' : `${entry.caption} ${entry.mnemonic}`,
    );

    expect(captions).toEqual([
      'Cut t',
      'Copy C',
      'Paste P',
      'Clear Selection l',
      'Select All A',
      '|',
      'Copy To... o',
      'Paste From... F',
      '|',
      'Flip/Rotate... R',
      'Stretch/Skew... S',
      'Invert Colors I',
    ]);
  });

  // The entries are those of the menu bar, so that both cannot drift apart.
  test('takes its entries from the Edit and the Image menu', () => {
    const menuBarEntries = [
      ...(editMenu.entries ?? []),
      ...(imageMenu.entries ?? []),
    ] as MenuEntry[];

    SELECTION_MENU_ENTRIES.filter(
      (entry): entry is MenuEntry => !('separator' in entry),
    ).forEach((entry) => {
      const original = menuBarEntries.find(
        ({ caption }) => caption === entry.caption,
      );
      expect(original).toEqual({ ...entry, mnemonic: original?.mnemonic });
      expect(original?.instance).toBe(entry.instance);
    });
  });
});
