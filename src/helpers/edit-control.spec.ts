import {
  getEditControlPadding,
  ignoresKey,
  isOnEditControlFrame,
} from './edit-control';

describe('getEditControlPadding', () => {
  // Measured in Windows 95 Paint: Width of Image > Attributes and the fields
  // of Stretch and Skew, 23 pixels high, have the text's cell of 13 rows from
  // 3 below their top and 3 right of their left edge, and the text's area
  // ends one pixel before the frame on the right.
  test('a control 23 pixels high', () => {
    expect(getEditControlPadding(23)).toEqual({
      top: 1,
      right: 1,
      bottom: 5,
      left: 1,
    });
  });

  // Not measured: a control too low for the line.
  test('a control lower than the line', () => {
    expect(getEditControlPadding(15).bottom).toBe(0);
  });
});

describe('isOnEditControlFrame', () => {
  // Measured in Windows 95 Paint, in the Width field, 45 by 23 pixels from
  // (306, 230) of the screen: the arrow and no focus on the frame, the I-beam
  // and the focus inside it.
  test.each([
    [0, 11, true],
    [1, 11, true],
    [2, 11, false],
    [42, 11, false],
    [43, 11, true],
    [24, 1, true],
    [24, 2, false],
    [24, 20, false],
    [24, 21, true],
  ])('x %i, y %i: %s', (x, y, expected) => {
    expect(isOnEditControlFrame(x, y, 45, 23)).toBe(expected);
  });
});

describe('ignoresKey', () => {
  const press = (key: string, modifiers?: Partial<KeyboardEvent>) => ({
    key,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    ...modifiers,
  });

  // Measured in Windows 95 Paint: Ctrl+A selected nothing in the Width
  // field. The other keys are the browser's: Ctrl+X, Ctrl+V and Home were
  // measured to act as there; Shift+Ctrl+A: Not measured.
  test.each([
    [press('a', { ctrlKey: true }), true],
    [press('A', { ctrlKey: true }), true],
    [press('a'), false],
    [press('x', { ctrlKey: true }), false],
    [press('v', { ctrlKey: true }), false],
    [press('Home'), false],
    [press('A', { ctrlKey: true, shiftKey: true }), false],
    [press('a', { ctrlKey: true, altKey: true }), false],
  ])('%o: %s', (event, expected) => {
    expect(ignoresKey(event)).toBe(expected);
  });
});
