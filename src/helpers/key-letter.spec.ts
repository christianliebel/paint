import { getKeyLetter } from './key-letter';

describe('getKeyLetter', () => {
  test.each([
    // The letter typed counts, also in upper case.
    ['y', 'KeyY', 'y'],
    ['Y', 'KeyY', 'y'],
    // A German keyboard: Y and Z have swapped places.
    ['y', 'KeyZ', 'y'],
    ['z', 'KeyY', 'z'],
    // Option on a Mac: the key types no Latin letter, its place counts.
    ['¥', 'KeyY', 'y'],
    ['Ω', 'KeyZ', 'z'],
    // A key that is no letter at all.
    ['Enter', 'Enter', undefined],
    ['1', 'Digit1', undefined],
    ['ö', 'Semicolon', undefined],
  ])('takes %p at %p for %p', (key, code, letter) => {
    expect(getKeyLetter({ key, code })).toBe(letter);
  });
});
