import { HeldPress } from './held-press';

describe('HeldPress', () => {
  let page: EventTarget;
  let view: EventTarget;
  let press: HeldPress;

  beforeEach(() => {
    page = new EventTarget();
    view = new EventTarget();
    press = new HeldPress();
    press.connect(page, view);
  });

  afterEach(() => {
    press.disconnect();
  });

  test('acts on a release on the part after a press on it', () => {
    press.press(true);
    expect(press.release(true)).toBe(true);
  });

  test.each([
    [true, false],
    [false, true],
    [false, false],
  ])(
    'does not act after a press on the part: %s, released on it: %s',
    (pressed, released) => {
      press.press(pressed);
      expect(press.release(released)).toBe(false);
    },
  );

  // A press on the part released elsewhere on the page, then a press
  // elsewhere released on the part: the second release does not act.
  test.each(['pointerup', 'pointercancel', 'pointerdown'])(
    'forgets a press on the part at a %s elsewhere on the page',
    (type) => {
      press.press(true);
      page.dispatchEvent(new Event(type));
      expect(press.release(true)).toBe(false);
    },
  );

  test('forgets a press on the part as the view loses the focus', () => {
    press.press(true);
    view.dispatchEvent(new Event('blur'));
    expect(press.release(true)).toBe(false);
  });

  test('acts once for a press', () => {
    press.press(true);
    press.release(true);
    expect(press.release(true)).toBe(false);
  });

  test('hears the page no more once disconnected', () => {
    press.disconnect();
    press.press(true);
    page.dispatchEvent(new Event('pointerup'));
    expect(press.release(true)).toBe(true);
  });
});
