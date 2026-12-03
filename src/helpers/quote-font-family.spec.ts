import { quoteFontFamily } from './quote-font-family';

describe('quoteFontFamily', () => {
  test('quotes a single-word family', () => {
    expect(quoteFontFamily('Arial')).toBe('"Arial"');
  });

  test('keeps spaces inside the quotes', () => {
    expect(quoteFontFamily('Times New Roman')).toBe('"Times New Roman"');
  });

  test('keeps non-ASCII characters as they are', () => {
    expect(quoteFontFamily('ＭＳ ゴシック')).toBe('"ＭＳ ゴシック"');
  });

  test('escapes double quotes', () => {
    expect(quoteFontFamily('My "Fancy" Font')).toBe('"My \\"Fancy\\" Font"');
  });

  test('escapes backslashes', () => {
    expect(quoteFontFamily('Back\\slash')).toBe('"Back\\\\slash"');
  });

  test('escapes line breaks and other control characters', () => {
    expect(quoteFontFamily('a\nb')).toBe('"a\\a b"');
    expect(quoteFontFamily('a\x7fb')).toBe('"a\\7f b"');
  });

  test('replaces NUL with the replacement character', () => {
    expect(quoteFontFamily('a\0b')).toBe('"a�b"');
  });

  test('does not let a family name end the string', () => {
    const quoted = quoteFontFamily('x"; background: url(//example.com/)');

    expect(quoted).toBe('"x\\"; background: url(//example.com/)"');
    // Every double quote between the delimiters is escaped.
    expect(quoted.slice(1, -1)).not.toMatch(/(?<!\\)"/);
  });

  test('does not let a trailing backslash escape the closing quote', () => {
    expect(quoteFontFamily('x\\')).toBe('"x\\\\"');
  });
});
