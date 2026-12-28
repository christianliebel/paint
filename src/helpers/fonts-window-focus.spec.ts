import {
  givesKeysToFontField,
  hasFontsWindowFocus,
} from './fonts-window-focus';

/**
 * An element as far as the function looks at it: its name and the element
 * that has the focus in its shadow root.
 */
const element = (localName: string, inner?: Element): Element =>
  ({
    localName,
    shadowRoot: inner ? { activeElement: inner } : null,
  }) as unknown as Element;

describe('hasFontsWindowFocus', () => {
  it('finds the window within the shadow roots', () => {
    const field = element('input');
    const window = element('paint-dialog-text-toolbar', field);
    const root = { activeElement: element('paint-app', window) };
    expect(hasFontsWindowFocus(root as DocumentOrShadowRoot)).toBe(true);
  });

  it('is false while the text has the focus', () => {
    const area = element('paint-text-area', element('textarea'));
    const root = { activeElement: element('paint-app', element('x', area)) };
    expect(hasFontsWindowFocus(root as DocumentOrShadowRoot)).toBe(false);
  });

  it('is false while nothing has the focus', () => {
    const root = { activeElement: null };
    expect(hasFontsWindowFocus(root as DocumentOrShadowRoot)).toBe(false);
  });
});

describe('givesKeysToFontField', () => {
  it.each(['Escape', 'z', 'Z'])(
    'gives the keys to the font field after %s',
    (key) => {
      expect(givesKeysToFontField(key)).toBe(true);
    },
  );

  it.each(['Alt', 'F10', '1', 'Enter', 'ArrowLeft', 'Dead', undefined])(
    'leaves the keys after %s',
    (key) => {
      expect(givesKeysToFontField(key)).toBe(false);
    },
  );
});
