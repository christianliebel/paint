import {
  getColorsDragStep,
  isRightReleaseOfMouse,
  type ColorsDrag,
} from './colors-drag';

const held: ColorsDrag = { phase: 'held', leftHeld: true };
const menu: ColorsDrag = { phase: 'menu', leftHeld: true };
const menuUp: ColorsDrag = { phase: 'menu', leftHeld: false };
const loose: ColorsDrag = { phase: 'loose', leftHeld: false };

/**
 * A move of the mouse: `button` changed (-1 for none), `buttons` held.
 */
const move = (button: number, buttons: number, pointerType = 'mouse') =>
  ({ type: 'move', button, buttons, pointerType }) as const;

describe('isRightReleaseOfMouse', () => {
  test.each([
    ['the right button released, the left held', move(2, 1), true],
    ['the right button released alone', move(2, 0), true],
    ['the right button pressed', move(2, 3), false],
    ['a plain move', move(-1, 1), false],
    ['the middle button released', move(1, 1), false],
    ['the left button released, the right held', move(0, 2), false],
    ["a pen's barrel button released", move(2, 1, 'pen'), false],
    ['a finger', move(2, 1, 'touch'), false],
  ])('%s: %s', (_, input, expected) => {
    expect(isRightReleaseOfMouse(input)).toBe(expected);
  });
});

describe('getColorsDragStep', () => {
  // Measured in Windows 95 Paint: the fields follow the left button held.
  test('follows the pointer while the left button is held', () => {
    expect(getColorsDragStep(held, move(-1, 1))).toEqual({
      drag: held,
      takesPoint: true,
      opensMenu: false,
    });
  });

  // Measured: the right button pressed during the drag does nothing.
  test('goes on as before when the right button is pressed', () => {
    expect(getColorsDragStep(held, move(2, 3))).toEqual({
      drag: held,
      takesPoint: true,
      opensMenu: false,
    });
  });

  // Measured: its release opens "What's This?" at the pointer.
  test('opens the menu at the release of the right button', () => {
    expect(getColorsDragStep(held, move(2, 1))).toEqual({
      drag: menu,
      takesPoint: false,
      opensMenu: true,
    });
  });

  test('leaves pens and fingers as they are', () => {
    expect(getColorsDragStep(held, move(2, 1, 'pen'))).toEqual({
      drag: held,
      takesPoint: true,
      opensMenu: false,
    });
  });

  // Measured: while the menu is open, the fields stay.
  test.each([
    ['a move', move(-1, 1)],
    ['a move with the left button up', move(-1, 0)],
    ['the right button released again', move(2, 1)],
  ])('keeps the fields at %s while the menu is open', (_, input) => {
    expect(getColorsDragStep(menu, input)).toEqual({
      drag: menu,
      takesPoint: false,
      opensMenu: false,
    });
  });

  test('ends at the release with the point of the release', () => {
    expect(getColorsDragStep(held, { type: 'release' })).toEqual({
      takesPoint: true,
      opensMenu: false,
    });
  });

  test('ends when the pointer is lost', () => {
    expect(getColorsDragStep(held, { type: 'lost' })).toEqual({
      takesPoint: false,
      opensMenu: false,
    });
  });

  // Measured: the menu takes the release of the left button.
  test.each([{ type: 'release' }, { type: 'lost' }] as const)(
    'goes on after $type while the menu is open',
    (input) => {
      expect(getColorsDragStep(menu, input)).toEqual({
        drag: menuUp,
        takesPoint: false,
        opensMenu: false,
      });
    },
  );

  // Measured: Esc closes the menu, and the drag goes on with the button up;
  // the fields take the pointer's place at once.
  test('goes on with the button up after Esc closed the menu', () => {
    expect(
      getColorsDragStep(menuUp, { type: 'menu-closed', byEscape: true }),
    ).toEqual({ drag: loose, takesPoint: true, opensMenu: false });
  });

  test('goes on held after Esc with the left button still down', () => {
    expect(
      getColorsDragStep(menu, { type: 'menu-closed', byEscape: true }),
    ).toEqual({ drag: held, takesPoint: true, opensMenu: false });
  });

  test.each([menu, menuUp])('ends when the menu closes otherwise', (drag) => {
    expect(
      getColorsDragStep(drag, { type: 'menu-closed', byEscape: false }),
    ).toEqual({ takesPoint: false, opensMenu: false });
  });

  test.each([true, false])(
    'takes no notice of a menu closed while held (by Esc: %s)',
    (byEscape) => {
      expect(
        getColorsDragStep(held, { type: 'menu-closed', byEscape }),
      ).toEqual({ drag: held, takesPoint: false, opensMenu: false });
    },
  );

  test.each([held, menu, menuUp])(
    'takes no notice of a press before the drag goes on loose',
    (drag) => {
      expect(getColorsDragStep(drag, { type: 'press' })).toEqual({
        drag,
        takesPoint: false,
        opensMenu: false,
      });
    },
  );

  // Measured: after Esc the fields follow the pointer with the button up.
  test('follows the mouse with the button up', () => {
    expect(getColorsDragStep(loose, move(-1, 0))).toEqual({
      drag: loose,
      takesPoint: true,
      opensMenu: false,
    });
  });

  test.each(['pen', 'touch'])('takes no notice of a %s then', (type) => {
    expect(getColorsDragStep(loose, move(-1, 0, type))).toEqual({
      drag: loose,
      takesPoint: false,
      opensMenu: false,
    });
  });

  // Not measured: the right button released then.
  test('opens no menu with the button up', () => {
    expect(getColorsDragStep(loose, move(2, 0))).toEqual({
      drag: loose,
      takesPoint: true,
      opensMenu: false,
    });
  });

  // Measured: the next left click ends it.
  test('ends at a press of the left button with the button up', () => {
    expect(getColorsDragStep(loose, { type: 'press' })).toEqual({
      takesPoint: false,
      opensMenu: false,
    });
  });

  test.each([
    { type: 'release' },
    { type: 'lost' },
    { type: 'menu-closed', byEscape: true },
  ] as const)('goes on after $type with the button up', (input) => {
    expect(getColorsDragStep(loose, input)).toEqual({
      drag: loose,
      takesPoint: false,
      opensMenu: false,
    });
  });
});
