import { replaceInlineStyle } from './replace-inline-style';

/**
 * Minimal stand-in for the inline style of an element. Like a browser, it
 * does not accept a value that is invalid for the property.
 */
function createStyle(initial: Record<string, string> = {}) {
  const declarations = new Map(Object.entries(initial));
  const style = {
    get length() {
      return declarations.size;
    },
    item: (index: number) => [...declarations.keys()][index] ?? '',
    removeProperty: (name: string) => {
      const value = declarations.get(name) ?? '';
      declarations.delete(name);
      return value;
    },
    setProperty: (name: string, value: string) => {
      if (!value.includes('invalid') && !value.includes(';')) {
        declarations.set(name, value);
      }
    },
  };
  return {
    style: style as unknown as CSSStyleDeclaration,
    declarations: () => Object.fromEntries(declarations),
  };
}

describe('replaceInlineStyle', () => {
  test('sets the properties', () => {
    const { style, declarations } = createStyle();

    replaceInlineStyle(style, { width: '10px', '--grid-size': '4px' });

    expect(declarations()).toEqual({ width: '10px', '--grid-size': '4px' });
  });

  test('leaves out undefined properties', () => {
    const { style, declarations } = createStyle();

    replaceInlineStyle(style, { width: '10px', height: undefined });

    expect(declarations()).toEqual({ width: '10px' });
  });

  test('drops the previous declarations', () => {
    const { style, declarations } = createStyle({
      width: '10px',
      cursor: 'zoom-in',
    });

    replaceInlineStyle(style, { height: '20px' });

    expect(declarations()).toEqual({ height: '20px' });
  });

  test('does not keep the previous value when the new one is invalid', () => {
    const { style, declarations } = createStyle({ width: '10px' });

    replaceInlineStyle(style, { width: 'invalid', height: '20px' });

    expect(declarations()).toEqual({ height: '20px' });
  });

  test('sets each value as a single declaration', () => {
    const { style, declarations } = createStyle();

    replaceInlineStyle(style, {
      'font-family': '"Arial"; background-image: url(https://example.com/)',
    });

    expect(declarations()).toEqual({});
  });

  test('clears the style when no properties are given', () => {
    const { style, declarations } = createStyle({ width: '10px' });

    replaceInlineStyle(style, {});

    expect(declarations()).toEqual({});
  });
});
