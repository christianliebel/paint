/**
 * The inline style of an element: CSS property names (e.g., background-color
 * or --grid-size) and their values. Properties set to undefined are left out.
 */
export type InlineStyle = Readonly<Record<string, string | undefined>>;

/**
 * Replaces the inline style of an element through the CSSOM. Like assigning
 * the style attribute, this drops all previous declarations and ignores
 * values that are invalid for their property.
 */
export function replaceInlineStyle(
  style: CSSStyleDeclaration,
  inlineStyle: InlineStyle,
): void {
  while (style.length > 0) {
    style.removeProperty(style.item(0));
  }

  for (const [name, value] of Object.entries(inlineStyle)) {
    if (value !== undefined) {
      style.setProperty(name, value);
    }
  }
}
