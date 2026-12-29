import { readFontSize } from './font-size-field';

describe('readFontSize', () => {
  // Measured in Windows 95 Paint: the text typed, and the size it gave.
  test.each([
    ['12', 12],
    ['13', 13],
    ['15', 15],
    ['100', 100],
    ['1000', 1000],
    ['1', 1],
    ['12a', 12],
    [' 24', 24],
    ['12.9', 12],
    ['12+', 12],
    ['12.5', 12],
    ['012', 12],
    [' 12', 12],
  ])('takes %p as %d', (text, size) => {
    expect(readFontSize(text)).toEqual({ size, shown: String(size) });
  });

  // Measured in Windows 95 Paint: the next box showed "-12" in the field
  // for "-12", " -12" and "-12abc", "-5" for "-5" and "-5.5", "-1" for
  // "-1", and "5000" for "5000".
  test.each([
    ['-12', 9, '-12'],
    [' -12', 9, '-12'],
    ['-12abc', 9, '-12'],
    ['-5', 1, '-5'],
    ['-5.5', 1, '-5'],
    ['-1', 1, '-1'],
    ['5000', 5000, '5000'],
  ])('takes %p as %d, shown as %p', (text, size, shown) => {
    expect(readFontSize(text)).toEqual({ size, shown });
  });

  // Measured in Windows 95 Paint: the plain size that the letters of a size
  // with a minus matched (pixel-equal, or but for the "x" in the box), and
  // those that matched none, drawn at 1 here.
  test.each([
    [9, 6],
    [10, 7],
    [11, 8],
    [12, 9],
    [13, 10],
    [14, 11],
    [16, 13],
    [20, 18],
    [24, 22],
    [1, 1],
    [4, 1],
    [5, 1],
    [8, 1],
    [18, 1],
    [32, 1],
  ])('draws -%d at %d', (typed, size) => {
    expect(readFontSize(`-${typed}`)).toEqual({ size, shown: `-${typed}` });
  });

  // Not read: these are drawn at 1 here.
  test.each([2, 7, 15, 17, 19, 21, 25, 99])('draws -%d at 1', (typed) => {
    expect(readFontSize(`-${typed}`)).toEqual({ size: 1, shown: `-${typed}` });
  });

  it('draws a very large size with a minus at 1', () => {
    expect(readFontSize('-99999999999999999999999')).toEqual({
      size: 1,
      shown: `-${Number.MAX_SAFE_INTEGER}`,
    });
  });

  // Measured in Windows 95 Paint: these brought up the message about a size
  // that is not a number.
  test.each(['0', 'abc', 'a12', '+12', '', '-0', '-'])('refuses %p', (text) => {
    expect(readFontSize(text)).toEqual({ invalid: true });
  });

  it('takes a very large size as the largest exact number', () => {
    expect(readFontSize('99999999999999999999999')).toEqual({
      size: Number.MAX_SAFE_INTEGER,
      shown: String(Number.MAX_SAFE_INTEGER),
    });
  });
});
