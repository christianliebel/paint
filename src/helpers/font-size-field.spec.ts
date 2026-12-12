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
    ['-5', 1],
    ['12.9', 12],
  ])('takes %p as %d', (text, size) => {
    expect(readFontSize(text)).toEqual({ size });
  });

  // Measured in Windows 95 Paint: these brought up the message about a size
  // that is not a number.
  test.each(['0', 'abc', 'a12'])('refuses %p', (text) => {
    expect(readFontSize(text)).toEqual({ invalid: true });
  });

  it('takes a very large size as the largest exact number', () => {
    expect(readFontSize('99999999999999999999999')).toEqual({
      size: Number.MAX_SAFE_INTEGER,
    });
  });

  // Not measured: a plus sign.
  it('reads a plus sign', () => {
    expect(readFontSize('+20')).toEqual({ size: 20 });
  });

  it('keeps the size for an empty field', () => {
    expect(readFontSize('')).toEqual({ keep: true });
  });
});
