import {
  onOptionButtonBlur,
  onOptionButtonClick,
  onOptionButtonMouseDown,
} from './option-button-press';

/**
 * Returns an option button in a dialog whose push button OK has the focus,
 * with the space bar held on it or not.
 */
function createOptionButton(spaceHeld: boolean) {
  const ok = { tagName: 'PAINT-BUTTON', spaceHeld };
  const root = { activeElement: ok };
  return { getRootNode: () => root };
}

/**
 * Sends a press of a mouse button (0 the left one) to an option button and
 * returns whether its default was prevented.
 */
function pressOn(input: object, button = 0): boolean {
  const preventDefault = jest.fn();
  onOptionButtonMouseDown({ currentTarget: input, button, preventDefault });
  return preventDefault.mock.calls.length > 0;
}

/**
 * Sends a click to an option button and returns whether it was refused.
 * `detail` counts the presses of the mouse, 0 for a click of the keys.
 */
function clickOn(input: object, detail = 1): boolean {
  const preventDefault = jest.fn();
  onOptionButtonClick({ currentTarget: input, detail, preventDefault });
  return preventDefault.mock.calls.length > 0;
}

describe('the press on an option button', () => {
  // Measured in Windows 95 Paint: with the space bar held on OK of View >
  // Zoom > Custom, a click on 200 % chose nothing.
  test('chooses nothing while the space bar holds a push button', () => {
    const input = createOptionButton(true);

    pressOn(input);

    expect(clickOn(input)).toBe(true);
  });

  test('chooses as usual without a held push button', () => {
    const input = createOptionButton(false);

    pressOn(input);

    expect(clickOn(input)).toBe(false);
  });

  test('never refuses a click of the keys', () => {
    const input = createOptionButton(true);

    pressOn(input);

    expect(clickOn(input, 0)).toBe(false);
  });

  test('refuses nothing once a later press is not refused', () => {
    const ok = { tagName: 'PAINT-BUTTON', spaceHeld: true };
    const input = { getRootNode: () => ({ activeElement: ok }) };
    pressOn(input);

    ok.spaceHeld = false;
    pressOn(input);

    expect(clickOn(input)).toBe(false);
  });

  // Measured in Windows 95 Paint: with the left button held on Inches, the
  // right arrow moved the focus to cm, and the release chose nothing.
  test.each`
    held     | refused
    ${true}  | ${true}
    ${false} | ${false}
  `(
    'a press held while the focus leaves (held: $held) is refused: $refused',
    ({ held, refused }: { held: boolean; refused: boolean }) => {
      const input = Object.assign(createOptionButton(false), {
        matches: (selector: string) => selector === ':active' && held,
      });
      pressOn(input);

      onOptionButtonBlur({ currentTarget: input });

      expect(clickOn(input)).toBe(refused);
      expect(clickOn(input, 0)).toBe(false);
    },
  );

  // Measured in Windows 95 Paint: the right button neither chooses an
  // option button nor gives it the focus.
  test.each([
    [0, false],
    [2, true],
  ])('prevents the default of the button %p: %p', (button, expected) => {
    expect(pressOn(createOptionButton(false), button)).toBe(expected);
  });
});
