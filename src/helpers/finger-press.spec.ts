import { isFingerOn, pressesAtFingerRelease } from './finger-press';

const box = { left: 10, top: 20, right: 85, bottom: 43 };

describe('isFingerOn', () => {
  // The application's own rule: the box of a 75 by 23 pixel push button.
  it.each([
    [10, 20, true],
    [84.9, 42.9, true],
    [47, 31, true],
    [9.9, 31, false],
    [85, 31, false],
    [47, 19.9, false],
    [47, 43, false],
  ])('x %p, y %p: %p', (clientX, clientY, expected) => {
    expect(isFingerOn({ clientX, clientY }, box)).toBe(expected);
  });
});

describe('pressesAtFingerRelease', () => {
  // The application's own rule, after the release of the mouse button.
  it.each([
    ['pointerup', true, false, true],
    ['pointerup', false, false, false],
    ['pointerup', true, true, false],
    ['pointercancel', true, false, false],
    ['lostpointercapture', true, false, false],
  ])('%p, on %p, lost %p: %p', (type, isOn, isPressLost, expected) => {
    expect(pressesAtFingerRelease(type, isOn, isPressLost)).toBe(expected);
  });
});
