import { createElement } from '../testing/app';
import {
  getFocusRoot,
  getOwnApp,
  hasFocusInApp,
  isFocusOutsideOwnApp,
} from './own-app';

describe('getOwnApp', () => {
  test('finds the application of an element of its shadow root', () => {
    const app = createElement('paint-app');
    expect(getOwnApp(app.inside('paint-canvas'))).toBe(app.host);
  });

  test('finds the application itself', () => {
    const app = createElement('paint-app');
    expect(getOwnApp(app.host as unknown as Node)).toBe(app.host);
  });

  // A dialog's window lies in the shadow root of the dialog, which lies in
  // that of the application.
  test('looks through the shadow roots inside of the application', () => {
    const app = createElement('paint-app');
    const dialog = createElement(
      'paint-dialog-attributes',
      app.inside('x').getRootNode(),
    );
    expect(getOwnApp(dialog.inside('paint-window'))).toBe(app.host);
  });

  // An application that the page puts into the shadow root of an element of
  // its own, where the document does not find it.
  test('finds an application in the shadow root of another element', () => {
    const outer = createElement('host-element');
    const app = createElement('paint-app', outer.inside('x').getRootNode());
    expect(getOwnApp(app.inside('paint-canvas'))).toBe(app.host);
  });

  test('tells two applications on a page apart', () => {
    const page = {};
    const first = createElement('paint-app', page);
    const second = createElement('paint-app', page);
    expect(getOwnApp(second.inside('paint-canvas'))).toBe(second.host);
    expect(getOwnApp(first.inside('paint-canvas'))).toBe(first.host);
  });

  test('finds none for an element outside of every application', () => {
    const outer = createElement('host-element');
    expect(getOwnApp(outer.inside('div'))).toBeNull();
    expect(getOwnApp(null)).toBeNull();
    expect(getOwnApp(undefined)).toBeNull();
  });

  // Its shadow root still holds its elements, but nothing there is shown.
  test('finds none for an application that was taken off the page', () => {
    const app = createElement('paint-app');
    app.host.isConnected = false;
    expect(getOwnApp(app.inside('paint-canvas'))).toBeNull();
  });
});

describe('isFocusOutsideOwnApp', () => {
  test('is false for an element of the same application', () => {
    const app = createElement('paint-app');
    const field = app.inside('input') as Element;
    expect(isFocusOutsideOwnApp(app.inside('paint-menu'), field)).toBe(false);
  });

  test('is true for an element of the page', () => {
    const app = createElement('paint-app');
    const outer = createElement('host-element');
    const field = outer.inside('input') as Element;
    expect(isFocusOutsideOwnApp(app.inside('paint-menu'), field)).toBe(true);
  });

  test('is true for an element of another application', () => {
    const page = {};
    const first = createElement('paint-app', page);
    const second = createElement('paint-app', page);
    const field = second.inside('input') as Element;
    expect(isFocusOutsideOwnApp(first.inside('paint-menu'), field)).toBe(true);
  });

  // The document names only the host of the closed shadow root around it.
  test('is false while the application has the focus in a closed root', () => {
    const outer = createElement('host-element');
    const app = createElement('paint-app', outer.inside('x').getRootNode());
    (
      app.host.shadowRoot as unknown as { activeElement: unknown }
    ).activeElement = app.inside('input');
    expect(
      isFocusOutsideOwnApp(
        app.inside('paint-menu'),
        outer.host as unknown as Element,
      ),
    ).toBe(false);
  });

  // The focus falls back to the body when nothing else has it.
  test('is false for the body, the root element and nothing', () => {
    const app = createElement('paint-app');
    const node = app.inside('paint-menu');
    const page = (localName: string) =>
      ({ localName, getRootNode: () => ({}) }) as unknown as Element;
    expect(isFocusOutsideOwnApp(node, page('body'))).toBe(false);
    expect(isFocusOutsideOwnApp(node, page('html'))).toBe(false);
    expect(isFocusOutsideOwnApp(node, null)).toBe(false);
  });
});

describe('hasFocusInApp', () => {
  test('is true while an element of its own has the focus', () => {
    const app = createElement('paint-app');
    (
      app.host.shadowRoot as unknown as { activeElement: unknown }
    ).activeElement = app.inside('input');
    expect(hasFocusInApp(app.host as unknown as Element)).toBe(true);
  });

  // A page can make the application focusable; the root it lies in, the
  // page or a shadow root, names it then.
  test('is true while it has the focus itself', () => {
    const root = { activeElement: null as unknown };
    const app = createElement('paint-app', root);
    root.activeElement = app.host;
    expect(hasFocusInApp(app.host as unknown as Element)).toBe(true);
  });

  test('is false while the focus is elsewhere', () => {
    const app = createElement('paint-app', { activeElement: null });
    expect(hasFocusInApp(app.host as unknown as Element)).toBe(false);
  });
});

describe('getFocusRoot', () => {
  const page = { activeElement: null };

  beforeAll(() => {
    (globalThis as { document?: unknown }).document = page;
  });

  afterAll(() => {
    delete (globalThis as { document?: unknown }).document;
  });

  // The document names only the host of a closed shadow root.
  test('is the shadow root around the application while it has the focus', () => {
    const outer = createElement('host-element');
    const root = outer.inside('x').getRootNode() as {
      activeElement?: unknown;
    };
    const app = createElement('paint-app', root);
    root.activeElement = app.host;
    expect(getFocusRoot(app.inside('paint-canvas'))).toBe(root);
  });

  test('is the document while the focus lies outside of that root', () => {
    const outer = createElement('host-element');
    const app = createElement('paint-app', outer.inside('x').getRootNode());
    expect(getFocusRoot(app.inside('paint-canvas'))).toBe(page);
  });

  test('is the document for an application in the document', () => {
    const app = createElement('paint-app', { activeElement: {} });
    expect(getFocusRoot(app.inside('paint-canvas'))).toBe(page);
  });
});
