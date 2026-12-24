import { placeBelowMenuBar } from './dialog-place';

/**
 * Returns a dialog at the given place of the page in a root that holds a
 * menu bar at the given place, or none.
 */
function createDialog(
  host: { left: number; top: number },
  bar?: { left: number; bottom: number },
) {
  const root = {
    querySelector: (selector: string) =>
      selector === 'paint-menu-bar' && bar
        ? { getBoundingClientRect: () => bar }
        : null,
  };
  return {
    getRootNode: () => root,
    getBoundingClientRect: () => host,
  } as unknown as HTMLElement;
}

function createWindow() {
  return { position: { x: 100, y: 50 }, moveWindow: jest.fn() };
}

describe('placeBelowMenuBar', () => {
  // Measured in Windows 95 Paint: Options > Edit Colors at (7, 42) and
  // Stretch and Skew at (31, 120) of the screen, below a menu bar whose
  // lower left corner gives them the offsets (3, 0) and (27, 78).
  test.each([
    [
      { x: 3, y: 0 },
      { x: 3, y: 20 },
    ],
    [
      { x: 27, y: 78 },
      { x: 27, y: 98 },
    ],
  ])('places the frame at %o from the bar', (place, position) => {
    const window = createWindow();

    placeBelowMenuBar(
      createDialog({ left: 0, top: 0 }, { left: 0, bottom: 20 }),
      window,
      place,
    );

    expect(window.position).toEqual(position);
    expect(window.moveWindow).toHaveBeenCalled();
  });

  test('counts from the dialog, which lies over its application', () => {
    const window = createWindow();

    placeBelowMenuBar(
      createDialog({ left: 60, top: 140 }, { left: 64, bottom: 160 }),
      window,
      { x: 3, y: 0 },
    );

    expect(window.position).toEqual({ x: 7, y: 20 });
  });

  test('leaves the window where it is without a menu bar', () => {
    const window = createWindow();

    placeBelowMenuBar(createDialog({ left: 0, top: 0 }), window, {
      x: 3,
      y: 0,
    });

    expect(window.position).toEqual({ x: 100, y: 50 });
    expect(window.moveWindow).not.toHaveBeenCalled();
  });

  test('does nothing without a window', () => {
    expect(() =>
      placeBelowMenuBar(
        createDialog({ left: 0, top: 0 }, { left: 0, bottom: 20 }),
        undefined,
        { x: 3, y: 0 },
      ),
    ).not.toThrow();
  });
});
