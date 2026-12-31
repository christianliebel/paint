import {
  getColorsDragStep,
  isRightReleaseOfMouse,
  type ColorsDrag,
} from './colors-drag';

const held: ColorsDrag = { phase: 'held' };
const menu: ColorsDrag = { phase: 'menu' };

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
        drag: menu,
        takesPoint: false,
        opensMenu: false,
      });
    },
  );

  test('ends when the menu closes', () => {
    expect(getColorsDragStep(menu, { type: 'menu-closed' })).toEqual({
      takesPoint: false,
      opensMenu: false,
    });
  });

  test('takes no notice of a menu closed while held', () => {
    expect(getColorsDragStep(held, { type: 'menu-closed' })).toEqual({
      drag: held,
      takesPoint: false,
      opensMenu: false,
    });
  });
});
