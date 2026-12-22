/**
 * An element of a page without a browser: it finds the root it lies in, as
 * a node does, and it may have a shadow root that elements are added to.
 */
export interface FakeElement {
  localName: string;
  isConnected: boolean;
  getRootNode: () => object;
  shadowRoot: FakeShadowRoot;
}

export interface FakeShadowRoot {
  host: FakeElement;
  appendChild: jest.Mock;
  removeChild: jest.Mock;
}

/**
 * Returns an element on the page, or in the given root, with a shadow root
 * of its own. What is added to the shadow root names it as its parent node,
 * and an element made by inside() lies in it.
 */
export function createElement(
  localName: string,
  root?: object,
): { host: FakeElement; inside: (localName: string) => Node } {
  const shadowRoot = {
    appendChild: jest.fn((child: { parentNode?: unknown }) => {
      child.parentNode = shadowRoot;
    }),
    removeChild: jest.fn((child: { parentNode?: unknown }) => {
      child.parentNode = undefined;
    }),
  } as unknown as FakeShadowRoot;
  const page = root ?? {};
  const host = {
    localName,
    isConnected: true,
    getRootNode: () => page,
    shadowRoot,
  };
  shadowRoot.host = host;
  return {
    host,
    inside: (name) =>
      ({ localName: name, getRootNode: () => shadowRoot }) as unknown as Node,
  };
}
