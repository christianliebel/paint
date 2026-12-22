import { createElement } from '../testing/app';
import { getOwnApp } from './own-app';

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
