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
  // for "-12", "5000" for "5000".
  test.each([
    ['-12', 1, '-12'],
    ['5000', 5000, '5000'],
  ])('takes %p as %d, shown as %p', (text, size, shown) => {
    expect(readFontSize(text)).toEqual({ size, shown });
  });

  // Not read: these follow from the rule that the field shows the number
  // read, with its sign ("-5" was read for the size of its text only).
  test.each([
    ['-5', '-5'],
    ['-1', '-1'],
    ['-5.5', '-5'],
    [' -12', '-12'],
    ['-12abc', '-12'],
    ['-99999999999999999999999', `-${Number.MAX_SAFE_INTEGER}`],
  ])('takes %p as 1, shown as %p', (text, shown) => {
    expect(readFontSize(text)).toEqual({ size: 1, shown });
  });

  // Measured in Windows 95 Paint: these brought up the message about a size
  // that is not a number.
  test.each(['0', 'abc', 'a12', '+12', ''])('refuses %p', (text) => {
    expect(readFontSize(text)).toEqual({ invalid: true });
  });

  it('takes a very large size as the largest exact number', () => {
    expect(readFontSize('99999999999999999999999')).toEqual({
      size: Number.MAX_SAFE_INTEGER,
      shown: String(Number.MAX_SAFE_INTEGER),
    });
  });
});
