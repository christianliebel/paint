import { getFocusedElement } from './get-focused-element';

function createRoot(activeElement: unknown): DocumentOrShadowRoot {
  return { activeElement } as DocumentOrShadowRoot;
}

describe('getFocusedElement', () => {
  test('returns the element that the document names', () => {
    const button = { shadowRoot: null };

    expect(getFocusedElement(createRoot(button))).toBe(button);
  });

  test('looks into the elements that hold the focused element', () => {
    const frame = { shadowRoot: null };
    const menu = { shadowRoot: createRoot(frame) };
    const app = { shadowRoot: createRoot(menu) };

    expect(getFocusedElement(createRoot(app))).toBe(frame);
  });

  test('stops at an element in which nothing has the focus', () => {
    const app = { shadowRoot: createRoot(null) };

    expect(getFocusedElement(createRoot(app))).toBe(app);
  });

  test('returns nothing if nothing has the focus', () => {
    expect(getFocusedElement(createRoot(null))).toBeNull();
  });
});
