import {
  hasHeldButtons,
  isIgnoredButtonChange,
  hasReleasedDragButton,
  isIgnoredPress,
  getPressDuringIgnoredButtonTarget,
  isPressDuringIgnoredButton,
  isRightButtonRelease,
  isLeftReleaseDuringRightButton,
  isRightPress,
  isRightReleaseDuringOtherButton,
} from './mouse-buttons';

describe('isIgnoredPress', () => {
  // Measured in Windows 95 Paint: the middle button does nothing; the left
  // and the right button are the tools' buttons. Not measured: the fourth
  // and the fifth button. A pen and a touch are left as they are.
  test.each<[string, number, boolean]>([
    ['mouse', 0, false],
    ['mouse', 1, true],
    ['mouse', 2, false],
    ['mouse', 3, true],
    ['mouse', 4, true],
    ['pen', 0, false],
    ['pen', 2, false],
    ['pen', 5, false],
    ['touch', 0, false],
  ])(
    'a press of a %s with the button %d: %s',
    (pointerType, button, ignored) => {
      expect(isIgnoredPress({ pointerType, button })).toBe(ignored);
    },
  );
});

describe('isIgnoredButtonChange', () => {
  // A move names the button whose press or release it tells of, or -1.
  test.each<[string, number, boolean]>([
    ['mouse', -1, false],
    ['mouse', 0, false],
    ['mouse', 2, false],
    ['mouse', 1, true],
    ['mouse', 3, true],
    ['mouse', 4, true],
    ['pen', 1, false],
    ['touch', -1, false],
  ])('a %s move naming the button %d: %s', (pointerType, button, result) => {
    expect(isIgnoredButtonChange({ pointerType, button })).toBe(result);
  });
});

describe('hasHeldButtons', () => {
  // Measured in Windows 95 Paint: a cancelled drag ends when the left and
  // the right button are up, whether the middle button is held or not.
  test.each<[string, number, boolean]>([
    ['mouse', 0, false],
    ['mouse', 1, true],
    ['mouse', 3, true],
    ['mouse', 4, false],
    ['mouse', 5, true],
    ['mouse', 6, true],
    ['mouse', 24, false],
    ['pen', 32, true],
    ['pen', 2, true],
    ['touch', 1, true],
    ['touch', 0, false],
  ])('a %s with the buttons %d holds one: %s', (pointerType, buttons, held) => {
    expect(hasHeldButtons({ pointerType, buttons })).toBe(held);
  });
});

describe('hasReleasedDragButton', () => {
  // Measured in Windows 95 Paint: the drag's own button ends the drag at
  // its release, the middle button still held. A pen keeps its drag until
  // it is lifted, as before.
  test.each<[string, number, boolean, boolean]>([
    ['mouse', 1, false, false],
    ['mouse', 5, false, false],
    ['mouse', 4, false, true],
    ['mouse', 0, false, true],
    ['mouse', 2, true, false],
    ['mouse', 6, true, false],
    ['mouse', 4, true, true],
    ['mouse', 1, true, true],
    ['pen', 32, false, false],
    ['pen', 2, false, false],
    ['touch', 0, false, false],
  ])(
    'a %s with the buttons %d, the right button %s: %s',
    (pointerType, buttons, isRightButton, released) => {
      expect(
        hasReleasedDragButton({ pointerType, buttons }, isRightButton),
      ).toBe(released);
    },
  );
});

describe('isRightButtonRelease', () => {
  // Measured in Windows 95 Paint (2 of 2 each order): the menu of the
  // thumbnail's title opens at the release of the right button, also while
  // the left one is still held, which the browser tells by a move.
  test.each<[string, string, number, number, boolean]>([
    ['the release of the right button alone', 'pointerup', 2, 0, true],
    ['the right button released, the left held', 'pointermove', 2, 1, true],
    ['the left button pressed, the right held', 'pointermove', 0, 3, false],
    ['the right button pressed, the left held', 'pointermove', 2, 3, false],
    ['a move with the right button held', 'pointermove', -1, 2, false],
    ['the release of the left button', 'pointerup', 0, 0, false],
  ])('tells %s', (_case, type, button, buttons, expected) => {
    expect(
      isRightButtonRelease({ pointerType: 'mouse', type, button, buttons }),
    ).toBe(expected);
  });
});

describe('isPressDuringIgnoredButton', () => {
  // Measured in Windows 95 Paint: with the middle button held first, the
  // left or the right button starts its drag as without it (40 of 40). Not
  // measured: the fourth and the fifth button held first. The left button
  // pressed while the right one is held, or the other way round, cancels.
  test.each<[string, number, number, boolean]>([
    ['mouse', 0, 5, true],
    ['mouse', 2, 6, true],
    ['mouse', 0, 9, true],
    ['mouse', 2, 18, true],
    ['mouse', 0, 1, false],
    ['mouse', 0, 7, false],
    ['mouse', 2, 7, false],
    ['mouse', 0, 4, false],
    ['mouse', 1, 5, false],
    ['mouse', 1, 6, false],
    ['mouse', 1, 7, false],
    ['mouse', 2, 3, false],
    ['mouse', 0, 3, false],
    ['mouse', -1, 5, false],
    ['pen', 0, 33, false],
    ['touch', 0, 5, false],
  ])(
    'a move of a %s naming the button %d with the buttons %d: %s',
    (pointerType, button, buttons, isPress) => {
      expect(isPressDuringIgnoredButton({ pointerType, button, buttons })).toBe(
        isPress,
      );
    },
  );
});

describe('getPressDuringIgnoredButtonTarget', () => {
  // A press that arrives as a move goes to the picture or to what lies
  // next to it, and to nothing while a drag is going on already.
  test.each<[string, number, number, boolean, boolean, string | undefined]>([
    ['mouse', 0, 5, false, true, 'picture'],
    ['mouse', 2, 6, false, false, 'margin'],
    ['mouse', 0, 5, true, true, undefined],
    ['mouse', 0, 1, false, true, undefined],
    ['pen', 0, 5, false, true, undefined],
  ])(
    'a %s naming the button %d with the buttons %d, dragging %s, on the picture %s: %s',
    (pointerType, button, buttons, isDragging, isOnPicture, target) => {
      expect(
        getPressDuringIgnoredButtonTarget(
          { pointerType, button, buttons },
          { isDragging, isOnPicture },
        ),
      ).toBe(target);
    },
  );
});

// The browser tells of a press or a release of one button while another
// one is held only by a move that names that button.
describe.each<
  [
    string,
    (
      event: Pick<PointerEvent, 'pointerType' | 'button' | 'buttons'>,
    ) => boolean,
    [string, number, number, boolean][],
  ]
>([
  [
    'isRightReleaseDuringOtherButton',
    isRightReleaseDuringOtherButton,
    [
      ['mouse', 2, 4, true],
      ['mouse', 2, 1, true],
      ['mouse', 2, 8, true],
      ['mouse', 2, 0, false],
      ['mouse', 2, 6, false],
      ['mouse', -1, 4, false],
      ['mouse', 0, 4, false],
      ['mouse', 1, 2, false],
      ['pen', 2, 1, false],
    ],
  ],
  [
    // The left button released while the right one (and maybe the middle
    // one) is held.
    'isLeftReleaseDuringRightButton',
    isLeftReleaseDuringRightButton,
    [
      ['mouse', 0, 2, true],
      ['mouse', 0, 6, true],
      ['mouse', 0, 3, false],
      ['mouse', 0, 0, false],
      ['mouse', 0, 4, false],
      ['mouse', -1, 2, false],
      ['mouse', 2, 1, false],
      ['touch', 0, 2, false],
    ],
  ],
  [
    'isRightPress',
    isRightPress,
    [
      ['mouse', 2, 2, true],
      ['mouse', 2, 3, true],
      ['mouse', 2, 1, false],
      ['mouse', 2, 0, false],
      ['mouse', 0, 2, false],
      ['mouse', -1, 2, false],
      ['pen', 2, 2, false],
    ],
  ],
])('%s', (_name, check, cases) => {
  test.each(cases)(
    'a %s naming the button %d with the buttons %d: %s',
    (pointerType, button, buttons, result) => {
      expect(check({ pointerType, button, buttons })).toBe(result);
    },
  );
});
