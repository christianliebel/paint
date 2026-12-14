import {
  getOptionButtonLayout,
  getTextBoxWidth,
  staysAtEnd,
} from './option-button';

describe('getOptionButtonLayout', () => {
  // Measured in Windows 95 Paint: Stretch and Skew, Horizontal (a control 16
  // pixels high from (108, 186) of the screen): circle from (109, 187), text
  // from x 126 with its underline in row 199, focus rectangle from x 125.
  // Flip and Rotate, Flip horizontal (15 pixels high from (75, 123)): circle
  // from (76, 124), text from x 93 with its underline in row 135, focus
  // rectangle from x 92.
  test.each([
    [16, { circleLeft: 1, circleTop: 1, textLeft: 18, textTop: 2 }],
    [15, { circleLeft: 1, circleTop: 1, textLeft: 18, textTop: 1 }],
  ])('a control %i pixels high', (height, expected) => {
    expect(getOptionButtonLayout(height)).toEqual({
      ...expected,
      focusLeft: 17,
    });
  });
});

describe('staysAtEnd', () => {
  // Measured in Windows 95 Paint, in Flip and Rotate (Flip horizontal, Flip
  // vertical, Rotate by angle) and Custom Zoom (100 % .. 800 %).
  test.each([
    ['ArrowUp', 0, 3, true],
    ['ArrowLeft', 0, 3, true],
    ['ArrowDown', 2, 3, true],
    ['ArrowRight', 4, 5, true],
    ['ArrowDown', 4, 5, true],
    ['ArrowRight', 0, 3, false],
    ['ArrowDown', 1, 3, false],
    ['ArrowUp', 2, 3, false],
    ['ArrowLeft', 4, 5, false],
    ['Tab', 0, 3, false],
  ])('%s at %i of %i: %s', (key, index, count, expected) => {
    expect(staysAtEnd(key, index, count)).toBe(expected);
  });
});

describe('getTextBoxWidth', () => {
  // Measured in Windows 95 Paint: "Flip horizontal", 64 pixels wide from x
  // 93, has the dotted rectangle of the focus from x 92 to x 157. The other
  // cases are captions of the browser's font: Not measured.
  test.each([
    [64, 66],
    [63.2, 66],
    [50.56, 53],
  ])('a caption %f pixels wide: %i', (width, expected) => {
    expect(getTextBoxWidth(width)).toBe(expected);
  });
});
