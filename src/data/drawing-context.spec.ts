import { createStorage } from '../testing/storage';
import { createDrawingContext } from './drawing-context';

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
  // Measured in Windows 95 Paint: a start of Paint clears the Shift of the
  // last press inside a box, see SelectTool.beginMove(). Each application
  // has a drawing context of its own, so two of them on a page keep their
  // own.
  test('has no Shift of a press inside a box, for each application', () => {
    const first = createDrawingContext();
    const second = createDrawingContext();
    expect(first.boxPress.shift).toBe(false);

    first.boxPress.shift = true;

    expect(second.boxPress.shift).toBe(false);
  });

  // Measured in Windows 95 Paint: every start is transparent.
  test('draws transparent', () => {
    expect(createDrawingContext().drawOpaque).toBe(false);
  });

  // The last box lifted belongs to one application, see keepStaleHole().
  test('has no box lifted, for each application', () => {
    const first = createDrawingContext();
    const second = createDrawingContext();
    expect(first.lastLift.box).toBeUndefined();

    first.lastLift.box = { x: 1, y: 2, width: 3, height: 4 };

    expect(second.lastLift.box).toBeUndefined();
  });

  // Measured in Windows 95 Paint: closed with the thumbnail showing, Paint
  // started with it turned on (it showed with the first Ctrl+PgDn); with
  // nothing stored, at a first start, it was on as well.
  test.each([
    [{ 'paint.showThumbnail': 'true' }, true],
    [{ 'paint.showThumbnail': 'false' }, false],
    [{}, true],
  ])('with %j has the thumbnail on: %s', (values, on) => {
    expect(isThumbnailOnAtStart(values)).toBe(on);
  });
});

// Two applications on one page: what one changes in place, such as its
// colors or its box for a text, the other must not see.
describe('createDrawingContext', () => {
  test('starts with a picture named as a new one', () => {
    expect(createDrawingContext().document.title).toBe('untitled');
  });

  test('shares no part with another drawing context', () => {
    const first = createDrawingContext();
    const second = createDrawingContext();
    const parts = Object.entries(first).filter(
      ([key, value]) =>
        typeof value === 'object' &&
        value !== null &&
        !['tool', 'previousEditingTool'].includes(key),
    );

    expect(parts.map(([key]) => key)).toEqual(
      expect.arrayContaining(['colors', 'palette', 'view', 'document', 'text']),
    );
    for (const [key, value] of parts) {
      expect(second[key as keyof typeof second]).not.toBe(value);
    }
  });
});
