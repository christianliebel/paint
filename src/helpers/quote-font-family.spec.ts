import { quoteFontFamily } from './quote-font-family';

describe('quoteFontFamily', () => {
  test.each([
    // Names without special characters are only put between quotes.
    ['Arial', '"Arial"'],
    ['Times New Roman', '"Times New Roman"'],
    ['ＭＳ ゴシック', '"ＭＳ ゴシック"'],
    // Quotes and backslashes must not end the string or escape its end.
    ['My "Fancy" Font', '"My \\"Fancy\\" Font"'],
    ['Back\\slash', '"Back\\\\slash"'],
    ['x\\', '"x\\\\"'],
    // Control characters are written as code points, NUL is replaced.
    ['a\nb', '"a\\a b"'],
    ['a\x7fb', '"a\\7f b"'],
    ['a\0b', '"a�b"'],
  ])('serializes %j', (family, expected) => {
    expect(quoteFontFamily(family)).toBe(expected);
  });

  test('does not let a family name end the string', () => {
    const quoted = quoteFontFamily('x"; background: url(//example.com/)');

    expect(quoted).toBe('"x\\"; background: url(//example.com/)"');
    // Every double quote between the delimiters is escaped.
    expect(quoted.slice(1, -1)).not.toMatch(/(?<!\\)"/);
  });
});
