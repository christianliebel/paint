/**
 * Serializes a font family name as a quoted CSS string, so it can be used in
 * a style declaration or a canvas font shorthand without being able to
 * terminate the string and add further declarations.
 * @see https://drafts.csswg.org/cssom/#serialize-a-string
 */
export function quoteFontFamily(family: string): string {
  let result = '"';
  for (const char of family) {
    const codePoint = char.codePointAt(0) ?? 0;
    if (codePoint === 0) {
      result += '�';
    } else if (codePoint <= 0x1f || codePoint === 0x7f) {
      result += `\\${codePoint.toString(16)} `;
    } else if (char === '"' || char === '\\') {
      result += `\\${char}`;
    } else {
      result += char;
    }
  }
  return `${result}"`;
}
