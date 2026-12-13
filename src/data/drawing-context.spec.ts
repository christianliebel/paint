import { createStorage } from '../testing/storage';

type Loaded = typeof import('./drawing-context');

/**
 * Returns whether the thumbnail is turned on when the application starts
 * with the given values in the browser's storage: the module is loaded anew
 * for each.
 */
function isThumbnailOnAtStart(values: Record<string, string>): boolean {
  const storage = createStorage(values);
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get: () => storage,
  });
  try {
    let on = false;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const loaded = require('./drawing-context') as Loaded;
      on = loaded.DRAWING_CONTEXT.view.thumbnail;
    });
    return on;
  } finally {
    delete (globalThis as { localStorage?: Storage }).localStorage;
  }
}

describe('the drawing context at the start', () => {
  // Measured in Windows 95 Paint: closed with the thumbnail showing, Paint
  // started with it turned on (it showed with the first Ctrl+PgDn).
  test.each([
    [{ 'paint.showThumbnail': 'true' }, true],
    [{ 'paint.showThumbnail': 'false' }, false],
    [{}, false],
  ])('with %j has the thumbnail on: %s', (values, on) => {
    expect(isThumbnailOnAtStart(values)).toBe(on);
  });
});
