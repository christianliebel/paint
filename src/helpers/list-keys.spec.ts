import { FONT_SIZES } from '../data/font-sizes';
import {
  getEntryAfterKey,
  getEntryByLetter,
  getFirstShownEntry,
  LIST_ROWS,
} from './list-keys';

/**
 * The fonts seen in the list of Windows 95 Paint that begin with "C", "T"
 * and "W", with entries before, between and after them.
 */
const FONTS = [
  'Abadi MT Condensed Light',
  'Arial',
  'Calisto MT',
  'Century Gothic',
  'Comic Sans MS',
  'Copperplate Gothic Bold',
  'Copperplate Gothic Light',
  'Courier',
  'Courier New',
  'Fixedsys',
  'Tahoma (Baltic)',
  'Tahoma (Central European)',
  'Tahoma (Western)',
  'Times New Roman',
  'Wingdings',
];

describe('getEntryAfterKey', () => {
  const count = FONT_SIZES.length;
  const sizeAfter = (key: string, size: number): number | undefined => {
    const index = getEntryAfterKey(key, FONT_SIZES.indexOf(size), count);
    return index === undefined ? undefined : FONT_SIZES[index];
  };

  it('shows five entries', () => {
    expect(LIST_ROWS).toBe(5);
  });

  // Measured in Windows 95 Paint in the list of sizes.
  test.each([
    ['ArrowDown', 8, 9],
    ['ArrowDown', 12, 14],
    ['ArrowDown', 28, 36],
    ['ArrowDown', 72, 72],
    ['ArrowUp', 28, 26],
    ['PageDown', 8, 12],
    ['PageDown', 12, 20],
    ['PageDown', 20, 28],
    ['PageDown', 28, 72],
    ['PageUp', 28, 20],
  ])('moves on %s from %d to %d', (key, from, to) => {
    expect(sizeAfter(key, from)).toBe(to);
  });

  // Measured in Windows 95 Paint: the list opened at 13, a size that is not
  // in it, then one key (Down from 5 and Up from 100 went to 8 as well).
  test.each([
    ['ArrowDown', 8],
    ['ArrowUp', 8],
    ['PageDown', 12],
    ['PageUp', 8],
  ])('moves on %s from no entry to %d', (key, to) => {
    expect(FONT_SIZES[getEntryAfterKey(key, -1, count) ?? -1]).toBe(to);
  });

  // Not measured: Up and PgUp stop at the first entry.
  test.each([
    ['ArrowUp', 8, 8],
    ['PageUp', 9, 8],
  ])('stops on %s from %d at %d', (key, from, to) => {
    expect(sizeAfter(key, from)).toBe(to);
  });

  // Measured in Windows 95 Paint in the list of fonts.
  test.each([
    ['Home', 'Times New Roman', 'Abadi MT Condensed Light'],
    ['End', 'Arial', 'Wingdings'],
    ['ArrowUp', 'Wingdings', 'Times New Roman'],
  ])('moves on %s from %s to %s', (key, from, to) => {
    const index = getEntryAfterKey(key, FONTS.indexOf(from), FONTS.length);
    expect(index === undefined ? undefined : FONTS[index]).toBe(to);
  });

  it('ignores other keys and empty lists', () => {
    expect(getEntryAfterKey('a', 3, count)).toBeUndefined();
    expect(getEntryAfterKey('ArrowDown', 0, 0)).toBeUndefined();
  });
});

describe('getEntryByLetter', () => {
  const walk = (letter: string, times: number): string[] => {
    const seen: string[] = [];
    let index = 0;
    for (let i = 0; i < times; i++) {
      index = getEntryByLetter(FONTS, index, letter) ?? index;
      seen.push(FONTS[index]);
    }
    return seen;
  };

  // Measured in Windows 95 Paint: "c" from the top, again and again.
  it('goes through the entries that begin with the letter and around', () => {
    expect(walk('c', 8)).toEqual([
      'Calisto MT',
      'Century Gothic',
      'Comic Sans MS',
      'Copperplate Gothic Bold',
      'Copperplate Gothic Light',
      'Courier',
      'Courier New',
      'Calisto MT',
    ]);
  });

  it('takes upper and lower case alike', () => {
    expect(walk('T', 2)).toEqual([
      'Tahoma (Baltic)',
      'Tahoma (Central European)',
    ]);
  });

  it('stays on the only entry with the letter', () => {
    const index = FONTS.indexOf('Wingdings');
    expect(getEntryByLetter(FONTS, index, 'w')).toBe(index);
  });

  it('finds nothing for a letter no entry begins with', () => {
    expect(getEntryByLetter(FONTS, 0, 'q')).toBeUndefined();
  });
});

describe('getFirstShownEntry', () => {
  test.each([
    ['shows an entry that shows already', 6, 4, 4],
    ['scrolls down as far as the entry', 9, 4, 5],
    ['scrolls up to the entry', 2, 4, 2],
    ['shows the last five entries at most', 15, 0, 11],
    ['keeps the list full at its end', 12, 12, 11],
  ])('%s', (_case, index, first, shown) => {
    expect(getFirstShownEntry(index, first, 16)).toBe(shown);
  });

  it('shows a list shorter than five entries from its first one', () => {
    expect(getFirstShownEntry(2, 0, 3)).toBe(0);
  });
});
